import { useCallback, useMemo, useRef } from 'react';
import { Share } from 'react-native';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import { useCupDetailsQuery } from '../../../hooks/useTournamentQueries';
import routes from '../../../routes';
import {
  buildPlayerAvatarMap,
  buildPlayerTeamMap,
} from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import type { Props } from './interfaces';

export function useTournamentCompleteScreen({ route, navigation }: Props) {
  const { cupId } = route.params;
  const cupQuery = useCupDetailsQuery(cupId);
  const cup = cupQuery.data;
  const sharingRef = useRef(false);

  const champion = useMemo(
    () => cup?.teams?.find(t => t.id === cup.champion),
    [cup?.teams, cup?.champion],
  );
  const runnerUp = useMemo(() => {
    const finalMatch = cup?.fixtures?.find(
      f => f.stage === 'final' && f.status === 'finished',
    );
    if (!finalMatch || !cup?.champion) return undefined;
    const loserId =
      finalMatch.a === cup.champion ? finalMatch.b : finalMatch.a;
    return cup.teams?.find(t => t.id === loserId);
  }, [cup?.fixtures, cup?.champion, cup?.teams]);

  const thirdPlace = useMemo(() => {
    if (!cup?.champion) return undefined;
    const excluded = new Set<number>([cup.champion]);
    if (runnerUp) excluded.add(runnerUp.id);

    const standings = cup.standings ?? [];
    const teams = cup.teams ?? [];
    const standingOrder = new Map(standings.map((row, idx) => [row.id, idx]));
    const semiLosers = [
      ...new Set(
        (cup.fixtures ?? [])
          .filter(
            f => f.stage === 'semi' && f.status === 'finished' && f.winner,
          )
          .map(f => (f.a === f.winner ? f.b : f.a))
          .filter(id => !excluded.has(id)),
      ),
    ].sort(
      (a, b) =>
        (standingOrder.get(a) ?? Number.MAX_SAFE_INTEGER) -
        (standingOrder.get(b) ?? Number.MAX_SAFE_INTEGER),
    );

    if (semiLosers.length > 0) {
      return teams.find(t => t.id === semiLosers[0]);
    }
    const fallbackRow = standings.find(row => !excluded.has(row.id));
    if (fallbackRow) {
      return teams.find(t => t.id === fallbackRow.id);
    }
    return teams.find(t => !excluded.has(t.id));
  }, [cup?.champion, cup?.fixtures, cup?.standings, cup?.teams, runnerUp]);

  const playerTeamMap = useMemo(
    () => buildPlayerTeamMap(cup?.teams, cup?.players),
    [cup?.teams, cup?.players],
  );
  const playerAvatarMap = useMemo(
    () => buildPlayerAvatarMap(cup?.players),
    [cup?.players],
  );

  const mvp = cup?.awards?.mvp;
  const mvpTeam = mvp ? playerTeamMap.get(mvp.id) : undefined;
  const mvpAvatarUri = mvp ? mvp.avatar ?? playerAvatarMap.get(mvp.id) : null;

  const matchesPlayed = useMemo(
    () => (cup?.fixtures ?? []).filter(f => f.status === 'finished').length,
    [cup?.fixtures],
  );

  const { refreshing: isRefetching, onRefresh: handleRefresh } =
    usePullToRefresh(() => [cupQuery.refetch()]);

  const handleOpenPlayer = useCallback(
    (playerId: number) => {
      if (!Number.isSafeInteger(playerId) || playerId < 1) return;
      navigation.navigate(routes.PLAYER_PROFILE, { cupId, playerId });
    },
    [cupId, navigation],
  );

  const handleOpenStandings = useCallback(() => {
    navigation.navigate(routes.STANDINGS, { cupId });
  }, [cupId, navigation]);

  const handleShare = useCallback(async () => {
    if (!cup || sharingRef.current) return;
    sharingRef.current = true;
    try {
      const lines = [
        `${champion?.name ?? 'Champions'} won ${cup.name}!`,
        runnerUp ? `Runner-Up: ${runnerUp.name}` : null,
        thirdPlace ? `3rd Place: ${thirdPlace.name}` : null,
        mvp
          ? `Player of the Tournament: ${mvp.name ?? ''} (${mvp.reason})`
          : null,
      ].filter(Boolean);
      await Share.share({ message: lines.join('\n') }).catch(() => { });
    } finally {
      sharingRef.current = false;
    }
  }, [cup, champion?.name, runnerUp, thirdPlace, mvp]);

  const isLoading = cupQuery.isLoading && !cup;
  const isError = cupQuery.isError && !cup;
  const errorMessage = isError ? getErrorMessage(cupQuery.error) : '';

  return {
    cup,
    champion,
    runnerUp,
    thirdPlace,
    matchesPlayed,
    playerTeamMap,
    playerAvatarMap,
    mvp,
    mvpTeam,
    mvpAvatarUri,
    isLoading,
    isError,
    errorMessage,
    isRefetching,
    handleRefresh,
    handleOpenPlayer,
    handleOpenStandings,
    handleShare,
  };
}
