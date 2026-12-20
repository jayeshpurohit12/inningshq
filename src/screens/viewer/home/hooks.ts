import { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../../context/AuthContext';
import {
  useCupsQuery,
  useLiveMatchesQuery,
  useMatchesQuery,
  useMeQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import type { MatchListItem } from '../../../types/api';
import type { Nav } from './interfaces';
import routes from '../../../routes';

export function useViewerHomeScreen() {
  const navigation = useNavigation<Nav>();
  const { canSwitchMode, setMode } = useAuth();

  const meQuery = useMeQuery();
  const cupsQuery = useCupsQuery();
  const liveQuery = useLiveMatchesQuery();
  const upcomingQuery = useMatchesQuery('upcoming');

  const me = meQuery.data;
  const cups = useMemo(() => cupsQuery.data ?? [], [cupsQuery.data]);
  const liveMatches = useMemo(() => liveQuery.data ?? [], [liveQuery.data]);
  const upcomingMatches = useMemo(() => {
    const list = upcomingQuery.data ?? [];
    const myCupId = me?.memberships[0]?.cup;
    if (!myCupId) return list.slice(0, 3);
    return [...list]
      .sort((a, b) => Number(b.cup === myCupId) - Number(a.cup === myCupId))
      .slice(0, 3);
  }, [upcomingQuery.data, me?.memberships]);

  const myTeam = me?.memberships[0];
  const featuredCup = useMemo(
    () =>
      cups.find(c => c.id === myTeam?.cup) ??
      cups.find(c => c.id === liveMatches[0]?.cup) ??
      cups[0] ??
      null,
    [cups, myTeam?.cup, liveMatches],
  );
  const otherCups = useMemo(
    () => cups.filter(c => c.id !== featuredCup?.id).slice(0, 6),
    [cups, featuredCup?.id],
  );

  const greetingName = useMemo(() => {
    const full = me?.profile?.name?.trim() || myTeam?.name?.trim() || '';
    if (!full) return 'there';
    return full.split(/\s+/)[0];
  }, [me?.profile?.name, myTeam?.name]);

  const featuredIsLive = Boolean(
    featuredCup && liveMatches.some(m => m.cup === featuredCup.id),
  );

  const { refreshing: isRefetching, onRefresh } = usePullToRefresh(() => [
    meQuery.refetch(),
    cupsQuery.refetch(),
    liveQuery.refetch(),
    upcomingQuery.refetch(),
  ]);

  const handleWatchMatch = useCallback(
    (match: MatchListItem) => {
      navigation.navigate(routes.WATCH_LIVE, {
        matchId: match.id,
        cupId: match.cup,
      });
    },
    [navigation],
  );

  const handleSwitchCreator = useCallback(() => {
    setMode('creator');
  }, [setMode]);

  const isLoadingInitial =
    meQuery.isLoading && cupsQuery.isLoading && liveQuery.isLoading;

  return {
    navigation,
    canSwitchMode,
    myTeam,
    featuredCup,
    otherCups,
    liveMatches,
    upcomingMatches,
    greetingName,
    featuredIsLive,
    isLoadingInitial,
    isRefetching,
    onRefresh,
    handleWatchMatch,
    handleSwitchCreator,
  };
}
