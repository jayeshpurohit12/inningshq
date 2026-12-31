import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { CreatorCupsApi } from '../../../apis/creator/cups';
import type { EditTournamentPayload } from '../../../components/creator/edit-tournament-modal';
import {
  hasTournamentStarted,
  isTournamentFinished,
} from '../../../constants/Tournament';
import {
  useCupDetailsQuery,
  useMeQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import { getErrorMessage } from '../../../utils/error';
import { patchCupMetaInCaches } from '../../../utils/queryCache';
import type { Nav, SectionKey } from './interfaces';

export function useCreatorTournamentScreen() {
  const navigation = useNavigation<Nav>();
  const queryClient = useQueryClient();

  const meQuery = useMeQuery();
  const createdCups = useMemo(
    () => meQuery.data?.created ?? [],
    [meQuery.data?.created],
  );

  const [selectedCupId, setSelectedCupId] = useState<number | undefined>(
    undefined,
  );
  const [section, setSection] = useState<SectionKey>('standings');
  const [publishing, setPublishing] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (!createdCups.length) {
      setSelectedCupId(undefined);
      return;
    }
    if (!selectedCupId || !createdCups.some(c => c.id === selectedCupId)) {
      setSelectedCupId(createdCups[0].id);
    }
  }, [createdCups, selectedCupId]);

  const cupQuery = useCupDetailsQuery(selectedCupId);
  const cup = cupQuery.data;

  const teamMap = useMemo(
    () => new Map((cup?.teams ?? []).map(t => [t.id, t])),
    [cup?.teams],
  );

  const upcomingFixtures = useMemo(
    () => (cup?.fixtures ?? []).filter(f => f.status !== 'finished'),
    [cup?.fixtures],
  );
  const finishedFixtures = useMemo(
    () => (cup?.fixtures ?? []).filter(f => f.status === 'finished'),
    [cup?.fixtures],
  );
  const liveCount = useMemo(
    () => upcomingFixtures.filter(f => f.status === 'live').length,
    [upcomingFixtures],
  );

  const { refreshing: isRefetching, onRefresh } = usePullToRefresh(() =>
    selectedCupId
      ? [meQuery.refetch(), cupQuery.refetch()]
      : [meQuery.refetch()],
  );

  const handlePublish = useCallback(async () => {
    if (!cup || publishing) return;
    setPublishing(true);
    try {
      const updatedCup = await CreatorCupsApi.updateCup(cup.id, {
        status: 'published',
      });
      patchCupMetaInCaches(queryClient, updatedCup);
      Alert.alert(
        'Tournament Published',
        `${cup.name} is now visible to viewers.`,
      );
    } catch (err) {
      Alert.alert('Could not publish', getErrorMessage(err));
    } finally {
      setPublishing(false);
    }
  }, [cup, publishing, queryClient]);

  const handleSelectCup = useCallback((id: number) => {
    setSelectedCupId(id);
  }, []);

  const canEditRules = Boolean(cup && !hasTournamentStarted(cup.fixtures));

  const handleOpenEdit = useCallback(() => {
    setEditOpen(true);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setEditOpen(false);
  }, []);

  const handleSaveCup = useCallback(
    async (payload: EditTournamentPayload) => {
      if (!cup) return;
      const updatedCup = await CreatorCupsApi.updateCup(cup.id, payload);
      patchCupMetaInCaches(queryClient, updatedCup);
    },
    [cup, queryClient],
  );

  const isChampionCrowned = isTournamentFinished(cup);
  const statusLabel = isChampionCrowned
    ? 'Complete'
    : liveCount > 0
      ? `${liveCount} Live`
      : cup?.status === 'published'
        ? 'Published'
        : 'Draft';

  const isLoadingInitial =
    meQuery.isLoading || (Boolean(selectedCupId) && !cup && cupQuery.isLoading);

  return {
    navigation,
    meQuery,
    createdCups,
    selectedCupId,
    section,
    setSection,
    publishing,
    cup,
    cupQuery,
    teamMap,
    upcomingFixtures,
    finishedFixtures,
    liveCount,
    isChampionCrowned,
    statusLabel,
    isLoadingInitial,
    isRefetching,
    onRefresh,
    handlePublish,
    handleSelectCup,
    canEditRules,
    editOpen,
    handleOpenEdit,
    handleCloseEdit,
    handleSaveCup,
  };
}
