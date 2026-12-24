import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { getValidAccessToken } from '../apis/common/client';
import Config from '../constants/Config';
import type { MatchSnapshot } from '../types/api';
import { transitionMatchToFinished } from '../utils/queryCache';

type ConnectionState = 'connecting' | 'live' | 'reconnecting' | 'offline';

export function useLiveMatch(
  matchId: number | undefined,
  enabled = true,
  suppressWriteRef?: { current: boolean },
) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ConnectionState>('offline');
  const maxRevisionRef = useRef(-1);

  useEffect(() => {
    maxRevisionRef.current = -1;

    if (!matchId || !enabled || !Config.wsBaseUrl) {
      setStatus('offline');
      return;
    }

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

    const connect = async () => {
      if (closed) return;
      const token = await getValidAccessToken();
      if (closed) return;
      if (!token) {
        setStatus('offline');
        return;
      }
      setStatus(attempt === 0 ? 'connecting' : 'reconnecting');

      // Ensure no previous socket remains attached before opening a new one.
      detachSocket(socket);
      socket = null;

      let nextSocket: WebSocket;
      try {
        // RN WebSocket supports custom handshake headers as the 3rd argument.
        nextSocket = new (WebSocket as any)(
          `${Config.wsBaseUrl}/v1/matches/${matchId}/live`,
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
        attempt = 0;
        setStatus('live');
      };

      nextSocket.onmessage = event => {
        if (closed || socket !== nextSocket) return;
        try {
          const snap = JSON.parse(String(event.data)) as MatchSnapshot;
          if (
            snap &&
            typeof snap.revision === 'number' &&
            snap.revision > maxRevisionRef.current
          ) {
            maxRevisionRef.current = snap.revision;
            const prev = queryClient.getQueryData<MatchSnapshot>([
              'match',
              matchId,
            ]);
            const transitionedToFinished =
              snap.status === 'finished' && prev?.status !== 'finished';
            if (!suppressWriteRef?.current) {
              queryClient.setQueryData<MatchSnapshot>(
                ['match', matchId],
                current => {
                  if (current && current.revision >= snap.revision) {
                    return current;
                  }
                  return snap;
                },
              );
            }
            if (transitionedToFinished) {
              transitionMatchToFinished(queryClient, snap);
              // Standings, awards, and player stats are server-computed.
              queryClient.invalidateQueries({ queryKey: ['cup', snap.cup] });
              queryClient.invalidateQueries({
                queryKey: ['cupStats', snap.cup],
              });
            }
          }
        } catch {
          // Ignore malformed frame
        }
      };

      nextSocket.onerror = () => {
        // onclose fires right after
      };

      nextSocket.onclose = () => {
        if (closed || socket !== nextSocket) return;
        detachSocket(nextSocket);
        socket = null;
        scheduleReconnect();
      };
    };

    const scheduleReconnect = () => {
      if (closed) return;
      clearRetryTimer();
      setStatus('reconnecting');
      const delay = Math.min(1000 * 2 ** attempt, 10_000);
      attempt += 1;
      retryTimer = setTimeout(() => {
        retryTimer = null;
        connect();
      }, delay);
    };

    connect();

    const appSub = AppState.addEventListener('change', state => {
      if (closed) return;
      if (state === 'active') {
        queryClient.invalidateQueries({ queryKey: ['match', matchId] });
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
  }, [matchId, enabled, queryClient, suppressWriteRef]);

  return status;
}
