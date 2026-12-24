import { useCallback, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { CreatorMatchesApi } from '../../../apis/creator/matches';
import type { SelectOption } from '../../../components/common/select-modal';
import {
  QueryKeys,
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import routes from '../../../routes';
import { formatRoleLabel } from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import type { Props } from './interfaces';

export function useOpeningPlayersScreen({ route, navigation }: Props) {
  const { matchId, cupId } = route.params;
  const queryClient = useQueryClient();
  const cupQuery = useCupDetailsQuery(cupId);
  const matchQuery = useMatchSnapshotQuery(matchId);
  const cup = cupQuery.data;
  const match = matchQuery.data;

  const activeInnings = match?.state.innings?.at(-1);
  const batPlayers = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === activeInnings?.team),
    [cup?.players, activeInnings?.team],
  );
  const bowlPlayers = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === activeInnings?.field),
    [cup?.players, activeInnings?.field],
  );

  const [striker, setStriker] = useState<number | null>(null);
  const [partner, setPartner] = useState<number | null>(null);
  const [bowler, setBowler] = useState<number | null>(null);
  const [picker, setPicker] = useState<null | 'striker' | 'partner' | 'bowler'>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const sId =
    striker && batPlayers.some(p => p.id === striker)
      ? striker
      : batPlayers[0]?.id ?? null;
  const pId =
    partner && partner !== sId && batPlayers.some(p => p.id === partner)
      ? partner
      : batPlayers.find(p => p.id !== sId)?.id ?? null;
  const bId =
    bowler && bowlPlayers.some(p => p.id === bowler)
      ? bowler
      : bowlPlayers[0]?.id ?? null;

  const batOpts = useMemo<SelectOption<number>[]>(
    () =>
      batPlayers.map(p => ({
        label: p.name,
        subtitle: formatRoleLabel(p.role),
        value: p.id,
      })),
    [batPlayers],
  );
  const bowlOpts = useMemo<SelectOption<number>[]>(
    () =>
      bowlPlayers.map(p => ({
        label: p.name,
        subtitle: formatRoleLabel(p.role),
        value: p.id,
      })),
    [bowlPlayers],
  );

  const start = useCallback(async () => {
    if (savingRef.current) return;
    if (!match || !sId || !pId || !bId || sId === pId) {
      Alert.alert(
        'Invalid selection',
        'Choose two distinct batters and an opening bowler.',
      );
      return;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      const updated = await CreatorMatchesApi.recordEvent(
        matchId,
        match.revision,
        { type: 'open', striker: sId, partner: pId, bowler: bId },
      );
      queryClient.setQueryData(QueryKeys.match(matchId), updated);
      navigation.replace(routes.LIVE_SCORING, { matchId, cupId });
    } catch (err) {
      Alert.alert('Could not open innings', getErrorMessage(err));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [match, sId, pId, bId, matchId, cupId, queryClient, navigation]);

  const isLoading =
    (!cup && cupQuery.isLoading) || (!match && matchQuery.isLoading);
  const isError = (!cup && cupQuery.isError) || (!match && matchQuery.isError);
  const errorMessage = isError
    ? getErrorMessage(matchQuery.error ?? cupQuery.error)
    : '';

  const handleRetry = useCallback(() => {
    cupQuery.refetch();
    matchQuery.refetch();
  }, [cupQuery, matchQuery]);

  return {
    batPlayers,
    bowlPlayers,
    sId,
    pId,
    bId,
    setStriker,
    setPartner,
    setBowler,
    batOpts,
    bowlOpts,
    picker,
    setPicker,
    saving,
    isLoading,
    isError,
    errorMessage,
    start,
    handleRetry,
  };
}
