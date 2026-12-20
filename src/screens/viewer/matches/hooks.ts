import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  useLiveMatchesQuery,
  useMatchesQuery,
  useMeQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import type { MatchListItem } from '../../../types/api';
import type { CupFilterOption, MatchRoute, Nav } from './interfaces';
import routes from '../../../routes';

export function useMatchesScreen() {
  const navigation = useNavigation<Nav>();
  const { data: me } = useMeQuery();
  const liveFeedQuery = useLiveMatchesQuery();
  const liveQuery = useMatchesQuery('live');
  const upcomingQuery = useMatchesQuery('upcoming');
  const finishedQuery = useMatchesQuery('finished');

  const [index, setIndex] = useState(0);
  const [cupFilter, setCupFilter] = useState<number | null>(null);
  const pickedInitialTabRef = useRef(false);

  const myTeamIds = useMemo(
    () => new Set((me?.memberships ?? []).map(m => m.team)),
    [me?.memberships],
  );

  const allLive = useMemo(() => {
    const scoreById = new Map(
      (liveFeedQuery.data ?? []).map(item => [item.id, item]),
    );
    const base = liveQuery.data ?? liveFeedQuery.data ?? [];
    return base.map(item => {
      const liveSnap = scoreById.get(item.id);
      if (liveSnap && liveSnap.revision >= item.revision) {
        return { ...item, state: liveSnap.state, revision: liveSnap.revision };
      }
      return item;
    });
  }, [liveQuery.data, liveFeedQuery.data]);

  const allUpcoming = useMemo(
    () => upcomingQuery.data ?? [],
    [upcomingQuery.data],
  );
  const allFinished = useMemo(
    () => finishedQuery.data ?? [],
    [finishedQuery.data],
  );

  const cupOptions = useMemo<CupFilterOption[]>(() => {
    const map = new Map<number, string>();
    for (const list of [allLive, allUpcoming, allFinished]) {
      for (const m of list) {
        if (m.cup && m.cupName && !map.has(m.cup)) {
          map.set(m.cup, m.cupName);
        }
      }
    }
    return [...map.entries()].map(([id, name]) => ({ id, name }));
  }, [allLive, allUpcoming, allFinished]);

  useEffect(() => {
    if (cupFilter !== null && !cupOptions.some(c => c.id === cupFilter)) {
      setCupFilter(null);
    }
  }, [cupFilter, cupOptions]);

  const filterAndPrioritize = useCallback(
    (items: MatchListItem[]) => {
      const filtered =
        cupFilter === null ? items : items.filter(m => m.cup === cupFilter);
      if (!myTeamIds.size) return filtered;
      return [...filtered].sort((a, b) => {
        const aMine = myTeamIds.has(a.a) || myTeamIds.has(a.b) ? 1 : 0;
        const bMine = myTeamIds.has(b.a) || myTeamIds.has(b.b) ? 1 : 0;
        return bMine - aMine;
      });
    },
    [cupFilter, myTeamIds],
  );

  const liveMatches = useMemo(
    () => filterAndPrioritize(allLive),
    [allLive, filterAndPrioritize],
  );
  const upcomingMatches = useMemo(
    () => filterAndPrioritize(allUpcoming),
    [allUpcoming, filterAndPrioritize],
  );
  const finishedMatches = useMemo(
    () => filterAndPrioritize(allFinished),
    [allFinished, filterAndPrioritize],
  );

  useEffect(() => {
    if (
      pickedInitialTabRef.current ||
      liveQuery.isLoading ||
      upcomingQuery.isLoading
    ) {
      return;
    }
    pickedInitialTabRef.current = true;
    if (allLive.length === 0 && allUpcoming.length > 0) {
      setIndex(1);
    } else if (
      allLive.length === 0 &&
      allUpcoming.length === 0 &&
      allFinished.length > 0
    ) {
      setIndex(2);
    }
  }, [
    liveQuery.isLoading,
    upcomingQuery.isLoading,
    allLive.length,
    allUpcoming.length,
    allFinished.length,
  ]);

  const tabRoutes = useMemo<MatchRoute[]>(
    () => [
      {
        key: 'live',
        title: liveMatches.length ? `Live (${liveMatches.length})` : 'Live',
      },
      {
        key: 'upcoming',
        title: upcomingMatches.length
          ? `Fixtures (${upcomingMatches.length})`
          : 'Fixtures',
      },
      {
        key: 'finished',
        title: finishedMatches.length
          ? `Results (${finishedMatches.length})`
          : 'Results',
      },
    ],
    [liveMatches.length, upcomingMatches.length, finishedMatches.length],
  );

  const handleOpenMatch = useCallback(
    (match: MatchListItem) => {
      if (!Number.isSafeInteger(match.id) || match.id < 1) return;
      if (!Number.isSafeInteger(match.cup) || match.cup < 1) return;
      if (match.status === 'finished') {
        navigation.navigate(routes.MATCH_RESULT, {
          matchId: match.id,
          cupId: match.cup,
        });
      } else {
        navigation.navigate(routes.WATCH_LIVE, {
          matchId: match.id,
          cupId: match.cup,
        });
      }
    },
    [navigation],
  );

  const { refreshing: isRefetching, onRefresh: onRefreshAll } =
    usePullToRefresh(() => [
      liveFeedQuery.refetch(),
      liveQuery.refetch(),
      upcomingQuery.refetch(),
      finishedQuery.refetch(),
    ]);

  return {
    index,
    setIndex,
    cupFilter,
    setCupFilter,
    cupOptions,
    myTeamIds,
    allLive,
    liveMatches,
    upcomingMatches,
    finishedMatches,
    liveQuery,
    upcomingQuery,
    finishedQuery,
    routes: tabRoutes,
    isRefetching,
    handleOpenMatch,
    onRefreshAll,
  };
}
