import { useCallback, useMemo, useState } from 'react';
import { Share } from 'react-native';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import {
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import routes from '../../../routes';
import {
  buildPlayerTeamMap,
  computeResultSummary,
  formatOvers,
  formatStageLabel,
} from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import type { Props } from './interfaces';

export function useMatchResultScreen({ route, navigation }: Props) {
  const { matchId, cupId } = route.params;
  const [index, setIndex] = useState(0);

  const cupQuery = useCupDetailsQuery(cupId);
  const matchQuery = useMatchSnapshotQuery(matchId);
  const cup = cupQuery.data;
  const match = matchQuery.data;

  const teamMap = useMemo(
    () => new Map((cup?.teams ?? []).map(t => [t.id, t])),
    [cup?.teams],
  );
  const playerTeamMap = useMemo(
    () => buildPlayerTeamMap(cup?.teams, cup?.players),
    [cup?.teams, cup?.players],
  );

  const allInnings = useMemo(
    () => match?.state.innings ?? [],
    [match?.state.innings],
  );
  const teamA = match ? teamMap.get(match.a) : undefined;
  const teamB = match ? teamMap.get(match.b) : undefined;
  const winner = match?.state.winner
    ? teamMap.get(match.state.winner)
    : undefined;
  const hasSuperOver = allInnings.length > 2;

  const teamAInnings = useMemo(
    () => allInnings.slice(0, 2).find(inn => inn.team === teamA?.id),
    [allInnings, teamA?.id],
  );
  const teamBInnings = useMemo(
    () => allInnings.slice(0, 2).find(inn => inn.team === teamB?.id),
    [allInnings, teamB?.id],
  );

  const superOverLine = useMemo(() => {
    if (!hasSuperOver) return null;
    const soInnings = allInnings.slice(-2);
    return soInnings
      .map(inn => {
        const t = teamMap.get(inn.team);
        return `${t?.name ?? 'Team'} ${inn.runs}/${inn.wickets}`;
      })
      .join(' vs ');
  }, [allInnings, hasSuperOver, teamMap]);

  const resultSummary = useMemo(
    () =>
      computeResultSummary(
        allInnings.slice(0, 2),
        winner,
        cup?.size ?? 11,
        hasSuperOver,
      ),
    [allInnings, winner, cup?.size, hasSuperOver],
  );

  const mvp = match?.awards?.mvp;
  const mvpTeam = mvp ? playerTeamMap.get(mvp.id) : undefined;
  const stageLabel = formatStageLabel(match?.stage).toUpperCase();

  const { refreshing: isRefetching, onRefresh: handleRefresh } =
    usePullToRefresh(() => [cupQuery.refetch(), matchQuery.refetch()]);

  const handleOpenPlayer = useCallback(
    (playerId: number) => {
      if (!Number.isSafeInteger(playerId) || playerId < 1) return;
      navigation.navigate(routes.PLAYER_PROFILE, { cupId, playerId });
    },
    [cupId, navigation],
  );

  const handleWatchReplay = useCallback(() => {
    navigation.navigate(routes.WATCH_LIVE, { matchId, cupId });
  }, [matchId, cupId, navigation]);

  const handleShare = useCallback(async () => {
    if (!match) return;
    const scores = allInnings
      .slice(0, 2)
      .map(inn => {
        const t = teamMap.get(inn.team);
        return `${t?.name ?? 'Team'}: ${inn.runs}/${inn.wickets} (${formatOvers(
          inn.balls,
        )} ov)`;
      })
      .join('\n');
    const lines = [
      `${cup?.name ?? 'Innings HQ'} - ${stageLabel}`,
      `${teamA?.name ?? 'Team A'} vs ${teamB?.name ?? 'Team B'}`,
      scores,
      resultSummary,
      mvp ? `Player of the Match: ${mvp.name ?? ''} (${mvp.reason})` : null,
    ].filter(Boolean);
    await Share.share({ message: lines.join('\n') }).catch(() => {});
  }, [
    match,
    allInnings,
    teamMap,
    cup?.name,
    stageLabel,
    teamA?.name,
    teamB?.name,
    resultSummary,
    mvp,
  ]);

  const isLoading =
    (cupQuery.isLoading && !cup) || (matchQuery.isLoading && !match);
  const isError = (matchQuery.isError && !match) || (cupQuery.isError && !cup);
  const errorMessage = isError
    ? getErrorMessage(matchQuery.error ?? cupQuery.error)
    : '';

  return {
    index,
    setIndex,
    cup,
    match,
    allInnings,
    teamA,
    teamB,
    winner,
    teamAInnings,
    teamBInnings,
    superOverLine,
    resultSummary,
    stageLabel,
    mvp,
    mvpTeam,
    playerTeamMap,
    isLoading,
    isError,
    errorMessage,
    isRefetching,
    handleRefresh,
    handleOpenPlayer,
    handleWatchReplay,
    handleShare,
  };
}
