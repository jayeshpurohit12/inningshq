import { useCallback, useMemo, useState } from 'react';
import type { LiveBroadcastStats } from '../../../components/viewer/broadcast-overlay/interfaces';
import { useLiveMatch } from '../../../hooks/useLiveMatch';
import {
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import { formatOvers } from '../../../utils/cricket';
import type { Props } from './interfaces';
import routes from '../../../routes';

function shortName(full?: string): string {
  if (!full) return '';
  const parts = full.trim().split(/\s+/);
  return parts[0] ?? full;
}

export function useWatchLiveScreen(
  matchId: number,
  routeCupId: number | undefined,
  navigation: Props['navigation'],
) {
  const [index, setIndex] = useState(0);

  const matchQuery = useMatchSnapshotQuery(matchId);
  const match = matchQuery.data;
  const cupId = routeCupId ?? match?.cup;
  const cupQuery = useCupDetailsQuery(cupId);
  const cup = cupQuery.data;

  const conn = useLiveMatch(
    matchId,
    Boolean(match && match.status !== 'finished'),
  );

  const playerMap = useMemo(
    () => new Map((cup?.players ?? []).map(p => [p.id, p.name])),
    [cup?.players],
  );
  const teamMap = useMemo(
    () => new Map((cup?.teams ?? []).map(t => [t.id, t])),
    [cup?.teams],
  );

  const teamA = match ? teamMap.get(match.a) : undefined;
  const teamB = match ? teamMap.get(match.b) : undefined;
  const allInnings = useMemo(
    () => match?.state.innings ?? [],
    [match?.state.innings],
  );
  const innings = allInnings.at(-1);
  const reversedRecent = useMemo(
    () => [...(innings?.recent ?? [])].reverse(),
    [innings?.recent],
  );

  const isLive = match?.status === 'live';
  const isFinished = match?.status === 'finished';
  const totalOvers = innings?.superOver ? 1 : cup?.overs ?? 0;
  const ballsLeft = innings ? Math.max(totalOvers * 6 - innings.balls, 0) : 0;
  const runsNeeded =
    innings && innings.target > 0
      ? Math.max(innings.target - innings.runs, 0)
      : 0;
  const crr =
    innings && innings.balls > 0
      ? ((innings.runs * 6) / innings.balls).toFixed(2)
      : '0.00';
  const rrr =
    innings && innings.target > 0 && !isFinished && ballsLeft > 0
      ? ((runsNeeded * 6) / ballsLeft).toFixed(2)
      : null;

  const liveStats = useMemo<LiveBroadcastStats | undefined>(() => {
    if (!innings?.started) return undefined;
    const sId = innings.striker;
    const pId = innings.partner;
    const bId = innings.bowler;
    const sLine = sId ? innings.bat[String(sId)] : undefined;
    const pLine = pId ? innings.bat[String(pId)] : undefined;
    const bLine = bId ? innings.bowl[String(bId)] : undefined;
    const sName = sId ? shortName(playerMap.get(sId)) : '';
    const pName = pId ? shortName(playerMap.get(pId)) : '';
    const bName = bId ? shortName(playerMap.get(bId)) : '';
    return {
      strikerLabel: sName
        ? sLine
          ? `${sName}* ${sLine.runs}(${sLine.balls})`
          : `${sName}*`
        : undefined,
      partnerLabel: pName
        ? pLine
          ? `${pName} ${pLine.runs}(${pLine.balls})`
          : pName
        : undefined,
      bowlerLabel: bName
        ? bLine
          ? `${bName} ${formatOvers(bLine.balls)}-${bLine.runs}-${
              bLine.wickets
            }`
          : bName
        : undefined,
      chaseLabel:
        innings.target > 0 && !isFinished
          ? `Need ${runsNeeded} (${ballsLeft}b)`
          : undefined,
    };
  }, [innings, playerMap, isFinished, runsNeeded, ballsLeft]);

  const { refreshing: isRefetching, onRefresh: handleRefresh } =
    usePullToRefresh(() =>
      cupId
        ? [matchQuery.refetch(), cupQuery.refetch()]
        : [matchQuery.refetch()],
    );

  const handleOpenPlayer = useCallback(
    (playerId: number) => {
      if (!cupId || !Number.isSafeInteger(playerId) || playerId < 1) return;
      navigation.navigate(routes.PLAYER_PROFILE, { cupId, playerId });
    },
    [navigation, cupId],
  );

  return {
    index,
    setIndex,
    match,
    matchQuery,
    cup,
    cupId,
    conn,
    playerMap,
    teamA,
    teamB,
    allInnings,
    innings,
    reversedRecent,
    isLive,
    isFinished,
    ballsLeft,
    runsNeeded,
    crr,
    rrr,
    liveStats,
    isRefetching,
    handleRefresh,
    handleOpenPlayer,
  };
}
