import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { getValidAccessToken } from '../apis/common/client';
import Config from '../constants/Config';
import type { MatchSnapshot } from '../types/api';
import { QueryKeys } from './useTournamentQueries';
import {
  transitionMatchToFinished,
  transitionMatchToLive,
} from '../utils/queryCache';

const optimisticMatches = new Set<number>();

export function setMatchOptimistic(matchId: number, active: boolean) {
  if (active) optimisticMatches.add(matchId);
  else optimisticMatches.delete(matchId);
}

export function clearOptimisticMatches() {
  optimisticMatches.clear();
}

interface GlobalLiveFrame {
  type?: string;
  game?: MatchSnapshot;
}

export function applyGlobalMatchUpdate(
  queryClient: QueryClient,
  game: MatchSnapshot,
) {
  const prevSnap = queryClient.getQueryData<MatchSnapshot>(
    QueryKeys.match(game.id),
  );
  const wasAlreadyFinished = prevSnap?.status === 'finished';

  if (!optimisticMatches.has(game.id)) {
    queryClient.setQueryData<MatchSnapshot>(QueryKeys.match(game.id), prev => {
      if (prev && prev.revision >= game.revision) return prev;
      return game;
    });
  }

  if (game.status === 'live') {
    const satisfied = transitionMatchToLive(queryClient, game);
    if (!satisfied) {
      queryClient.invalidateQueries({ queryKey: QueryKeys.liveMatches });
      queryClient.invalidateQueries({ queryKey: QueryKeys.matches('live') });
      queryClient.invalidateQueries({
        queryKey: QueryKeys.matches('upcoming'),
      });
    }
  } else if (game.status === 'finished') {
    transitionMatchToFinished(queryClient, game);
    if (!wasAlreadyFinished) {
      // Standings, awards, and player stats are server-computed.
      queryClient.invalidateQueries({ queryKey: QueryKeys.cup(game.cup) });
      queryClient.invalidateQueries({ queryKey: QueryKeys.cupStats(game.cup) });
    }
  }
}

export function useGlobalLiveFeed(enabled = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !Config.wsBaseUrl) return;

    let closed = false;
    let attempt = 0;
    let socket: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const clearRetryTimer = () => {
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
    };

    const detachSocket = (ws: WebSocket | null) => {
      if (!ws) return;
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      if (
        ws.readyState === WebSocket.CONNECTING ||
        ws.readyState === WebSocket.OPEN
      ) {
        ws.close();
      }
    };

    const scheduleReconnect = () => {
      if (closed) return;
      clearRetryTimer();
      const delay = Math.min(1000 * 2 ** attempt, 10_000);
      attempt += 1;
      retryTimer = setTimeout(() => {
        retryTimer = null;
        connect();
      }, delay);
    };

    const connect = async () => {
      if (closed) return;
      const token = await getValidAccessToken();
      if (closed || !token) return;

      detachSocket(socket);
      socket = null;

      let nextSocket: WebSocket;
      try {
        nextSocket = new (WebSocket as any)(
          `${Config.wsBaseUrl}/v1/live`,
          undefined,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } catch {
        scheduleReconnect();
        return;
      }

      socket = nextSocket;

      nextSocket.onopen = () => {
        if (closed || socket !== nextSocket) return;
        const wasReconnect = attempt > 0;
        attempt = 0;
        if (wasReconnect) {
          queryClient.invalidateQueries({ queryKey: QueryKeys.liveMatches });
        }
      };

      nextSocket.onmessage = event => {
        if (closed || socket !== nextSocket) return;
        try {
          const frame = JSON.parse(String(event.data)) as GlobalLiveFrame;
          if (
            frame.type === 'match' &&
            frame.game &&
            typeof frame.game.id === 'number' &&
            typeof frame.game.revision === 'number'
          ) {
            applyGlobalMatchUpdate(queryClient, frame.game);
          }
        } catch {
          // Ignore malformed frame
        }
      };

      nextSocket.onerror = () => {
        // onclose handles reconnect
      };

      nextSocket.onclose = () => {
        if (closed || socket !== nextSocket) return;
        detachSocket(nextSocket);
        socket = null;
        scheduleReconnect();
      };
    };

    connect();

    const appSub = AppState.addEventListener('change', state => {
      if (closed) return;
      if (state === 'active') {
        if (
          !socket ||
          socket.readyState === WebSocket.CLOSED ||
          socket.readyState === WebSocket.CLOSING
        ) {
          clearRetryTimer();
          attempt = 0;
          connect();
        }
      } else {
        clearRetryTimer();
      }
    });

    return () => {
      closed = true;
      appSub.remove();
      clearRetryTimer();
      detachSocket(socket);
      socket = null;
    };
  }, [enabled, queryClient]);
}
