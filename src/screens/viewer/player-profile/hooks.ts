import { useCallback, useMemo } from 'react';
import { usePlayerProfileQuery } from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import routes from '../../../routes';
import { getErrorMessage } from '../../../utils/error';
import type { Props } from './interfaces';

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function formatGender(gender?: string): string | null {
  if (!gender) return null;
  const g = gender.trim().toLowerCase();
  if (g === 'male') return 'Men';
  if (g === 'female') return 'Women';
  return 'Open';
}

export function usePlayerProfileScreen({ route, navigation }: Props) {
  const { cupId, playerId } = route.params;
  const profileQuery = usePlayerProfileQuery(cupId, playerId);
  const profile = profileQuery.data;

  const derived = useMemo(() => {
    if (!profile) return null;
    const { batting, bowling, fielding, matches, mvp } = profile.stats;
    const det = profile.details;

    const batInns =
      det?.batting.innings ??
      (batting.balls > 0 || batting.runs > 0 || batting.outs > 0 ? matches : 0);
    const notOuts = det?.batting.notOuts ?? Math.max(batInns - batting.outs, 0);
    const batAvg =
      det?.batting.average ??
      (batting.outs > 0 ? round1(batting.runs / batting.outs) : batting.runs);
    const highestNotOut = det?.batting.highestNotOut ?? false;
    const highestLabel =
      batInns > 0 ? `${batting.highest}${highestNotOut ? '*' : ''}` : '—';
    const boundaryRuns = batting.fours * 4 + batting.sixes * 6;
    const boundaryPct =
      det?.batting.boundaryRunsPct ??
      (batting.runs > 0 ? round1((boundaryRuns * 100) / batting.runs) : 0);
    const runningPct = batting.runs > 0 ? Math.max(100 - boundaryPct, 0) : 0;

    const bowlInns = det?.bowling.innings ?? (bowling.balls > 0 ? matches : 0);
    const bowlAvg =
      det?.bowling.average ??
      (bowling.wickets > 0 ? round1(bowling.runs / bowling.wickets) : 0);
    const bowlSr =
      det?.bowling.strikeRate ??
      (bowling.wickets > 0 ? round1(bowling.balls / bowling.wickets) : 0);
    const bestLabel =
      bowlInns > 0
        ? det
          ? `${det.bowling.bestWickets}/${det.bowling.bestRuns}`
          : `${bowling.wickets}/${bowling.runs}`
        : '—';

    const mvpBat = batting.runs;
    const mvpBowl = bowling.wickets * 20;
    const mvpField = fielding.dismissals * 8;
    const mvpTotal = Math.max(mvpBat + mvpBowl + mvpField, mvp, 0);

    return {
      genderLabel: formatGender(profile.gender),
      batting: {
        inns: batInns,
        notOuts,
        avg: batInns > 0 ? String(batAvg) : '—',
        sr: batInns > 0 ? String(batting.strikeRate) : '—',
        highestLabel,
        thirties: det?.batting.thirties ?? 0,
        fifties: det?.batting.fifties ?? 0,
        hundreds: det?.batting.hundreds ?? 0,
        ducks: det?.batting.ducks ?? 0,
        boundaryPct,
        runningPct,
      },
      bowling: {
        inns: bowlInns,
        bestLabel,
        avg: bowling.wickets > 0 ? String(bowlAvg) : '—',
        sr: bowling.wickets > 0 ? String(bowlSr) : '—',
        econ: bowlInns > 0 ? String(bowling.economy) : '—',
        threeWickets: det?.bowling.threeWickets ?? 0,
        fiveWickets: det?.bowling.fiveWickets ?? 0,
      },
      fielding: {
        total: fielding.dismissals,
        catches: det?.fielding.catches ?? 0,
        runOuts: det?.fielding.runOuts ?? 0,
        stumpings: det?.fielding.stumpings ?? 0,
        hasBreakdown: Boolean(det),
      },
      mvp: {
        total: mvp,
        bat: mvpBat,
        bowl: mvpBowl,
        field: mvpField,
        batShare: mvpTotal > 0 ? Math.max((mvpBat / mvpTotal) * 100, 0) : 0,
        bowlShare: mvpTotal > 0 ? Math.max((mvpBowl / mvpTotal) * 100, 0) : 0,
        fieldShare: mvpTotal > 0 ? Math.max((mvpField / mvpTotal) * 100, 0) : 0,
      },
      recentMatches: profile.recentMatches ?? [],
    };
  }, [profile]);

  const { refreshing: isRefetching, onRefresh: handleRefresh } =
    usePullToRefresh(() => [profileQuery.refetch()]);

  const handleOpenMatch = useCallback(
    (matchId: number) => {
      navigation.navigate(routes.MATCH_RESULT, { matchId, cupId });
    },
    [navigation, cupId],
  );

  const errorMessage = profileQuery.isError
    ? getErrorMessage(profileQuery.error)
    : '';

  return {
    profile,
    derived,
    isLoading: profileQuery.isLoading && !profile,
    isError: profileQuery.isError && !profile,
    isRefetching,
    errorMessage,
    handleRefresh,
    handleOpenMatch,
  };
}
