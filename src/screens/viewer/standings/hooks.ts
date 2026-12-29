import { useEffect, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../../context/AuthContext';
import {
  useCupDetailsQuery,
  useCupsQuery,
  useMeQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import type { Nav } from './interfaces';

export function useStandingsScreen(routeCupId?: number) {
  const navigation = useNavigation<Nav>();
  const { mode, canUseCreator } = useAuth();
  const isTabMode = !routeCupId;
  const isCreator = mode === 'creator' && canUseCreator;

  const meQuery = useMeQuery();
  const cupsQuery = useCupsQuery();
  const cups = useMemo(() => cupsQuery.data ?? [], [cupsQuery.data]);
  const [selectedCupId, setSelectedCupId] = useState<number | undefined>(
    routeCupId,
  );
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (routeCupId) {
      setSelectedCupId(routeCupId);
      return;
    }
    const preferred = meQuery.data?.memberships[0]?.cup ?? cups[0]?.id;
    if (!preferred) {
      setSelectedCupId(undefined);
      return;
    }
    if (!selectedCupId || !cups.some(c => c.id === selectedCupId)) {
      setSelectedCupId(preferred);
    }
  }, [routeCupId, meQuery.data?.memberships, cups, selectedCupId]);

  const cupQuery = useCupDetailsQuery(selectedCupId);
  const cup = cupQuery.data;
  const canManageCup = isCreator && Boolean(cup?.isOwner);

  const myTeamIds = useMemo(
    () => new Set((meQuery.data?.memberships ?? []).map(m => m.team)),
    [meQuery.data?.memberships],
  );
  const teamMap = useMemo(
    () => new Map((cup?.teams ?? []).map(t => [t.id, t])),
    [cup?.teams],
  );
  const upcoming = useMemo(
    () => (cup?.fixtures ?? []).filter(f => f.status !== 'finished'),
    [cup?.fixtures],
  );
  const finished = useMemo(
    () => (cup?.fixtures ?? []).filter(f => f.status === 'finished'),
    [cup?.fixtures],
  );
  const liveCount = useMemo(
    () => upcoming.filter(f => f.status === 'live').length,
    [upcoming],
  );

  const { refreshing: isRefetching, onRefresh: handleRefresh } =
    usePullToRefresh(() =>
      selectedCupId
        ? [cupsQuery.refetch(), cupQuery.refetch()]
        : [cupsQuery.refetch()],
    );

  const isLoadingInitial =
    (isTabMode && cupsQuery.isLoading && !selectedCupId) ||
    (Boolean(selectedCupId) && !cup && cupQuery.isLoading);

  return {
    navigation,
    isTabMode,
    canManageCup,
    cups,
    selectedCupId,
    setSelectedCupId,
    index,
    setIndex,
    cup,
    cupQuery,
    myTeamIds,
    teamMap,
    upcoming,
    finished,
    liveCount,
    isLoadingInitial,
    isRefetching,
    handleRefresh,
  };
}
