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

export function useSuperOverScreen({ route, navigation }: Props) {
  const { matchId, cupId } = route.params;
  const queryClient = useQueryClient();
  const cupQuery = useCupDetailsQuery(cupId);
  const matchQuery = useMatchSnapshotQuery(matchId);
  const cup = cupQuery.data;
  const match = matchQuery.data;

  const allInnings = useMemo(
    () => match?.state.innings ?? [],
    [match?.state.innings],
  );
  const innings = allInnings.at(-1);
  const prevFirst = allInnings[0];
  const prevSecond = allInnings[1];
  const teamA = cup?.teams.find(t => t.id === innings?.team);
  const teamB = cup?.teams.find(t => t.id === innings?.field);

  const previousSuperOvers = useMemo(
    () => allInnings.slice(0, -1).filter(inn => inn.superOver),
    [allInnings],
  );

  // Mirror backend repeat-Super-Over rules:
  // - Batters dismissed in any earlier Super Over cannot bat again.
  // - Bowlers who bowled the immediately preceding Super Over for this team must rest.
  const batPlayers = useMemo(() => {
    if (!innings) return [];
    return (cup?.players ?? []).filter(
      p =>
        p.team === innings.team &&
        !previousSuperOvers.some(prev => prev.bat[String(p.id)]?.out),
    );
  }, [cup?.players, innings, previousSuperOvers]);

  const bowlPlayers = useMemo(() => {
    if (!innings) return [];
    const lastFieldingSo = previousSuperOvers
      .filter(prev => prev.field === innings.field)
      .at(-1);
    return (cup?.players ?? []).filter(
      p => p.team === innings.field && !lastFieldingSo?.bowl[String(p.id)],
    );
  }, [cup?.players, innings, previousSuperOvers]);

  const maxWickets = Math.min(2, Math.max((cup?.size ?? 11) - 1, 1));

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
        'Choose two eligible distinct batters and an eligible bowler.',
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
      Alert.alert('Super Over error', getErrorMessage(err));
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
    cup,
    match,
    prevFirst,
    prevSecond,
    teamA,
    teamB,
    batPlayers,
    bowlPlayers,
    maxWickets,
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
