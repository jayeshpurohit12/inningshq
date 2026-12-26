import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useQueryClient } from '@tanstack/react-query';
import { CreatorMatchesApi } from '../../../apis/creator/matches';
import { getEffectiveOvers } from '../../../constants/Tournament';
import {
  QueryKeys,
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import { formatMatchDate, formatMatchTime } from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import { upsertFixtureInCaches } from '../../../utils/queryCache';
import type { Props, TossChoice } from './interfaces';
import routes from '../../../routes';

export const MIN_PLAYERS_TO_START = 2;

export function useTossScreen({ route, navigation }: Props) {
  const { matchId, cupId } = route.params;
  const queryClient = useQueryClient();

  const cupQuery = useCupDetailsQuery(cupId);
  const matchQuery = useMatchSnapshotQuery(matchId);
  const cup = cupQuery.data;
  const match = matchQuery.data;

  const teamA = useMemo(
    () => cup?.teams.find(t => t.id === match?.a),
    [cup?.teams, match?.a],
  );
  const teamB = useMemo(
    () => cup?.teams.find(t => t.id === match?.b),
    [cup?.teams, match?.b],
  );

  const teamAPlayers = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === match?.a),
    [cup?.players, match?.a],
  );
  const teamBPlayers = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === match?.b),
    [cup?.players, match?.b],
  );

  const teamACaptain = useMemo(
    () => teamAPlayers.find(p => p.role === 'captain')?.name,
    [teamAPlayers],
  );
  const teamBCaptain = useMemo(
    () => teamBPlayers.find(p => p.role === 'captain')?.name,
    [teamBPlayers],
  );

  const [winner, setWinner] = useState<number | null>(null);
  const [choice, setChoice] = useState<TossChoice>('bat');
  const [coinNote, setCoinNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [oversPickerOpen, setOversPickerOpen] = useState(false);
  const [savingOvers, setSavingOvers] = useState(false);

  const submittingRef = useRef(false);
  const coinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const coinRotate = useSharedValue(0);

  useEffect(
    () => () => {
      cancelAnimation(coinRotate);
      if (coinTimerRef.current) clearTimeout(coinTimerRef.current);
    },
    [coinRotate],
  );

  const coinAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${coinRotate.value}deg` }],
  }));

  const existingToss = match?.state.toss;
  const alreadyTossed = Boolean(existingToss);
  const isFinished = match?.status === 'finished';
  const hasStartedInnings = Boolean(
    match?.state.innings?.some(inn => inn.started),
  );

  const resolvedWinner = existingToss?.winner ?? winner ?? teamA?.id ?? null;
  const resolvedChoice: TossChoice = existingToss?.choice ?? choice;

  const winnerTeam =
    resolvedWinner === teamA?.id
      ? teamA
      : resolvedWinner === teamB?.id
      ? teamB
      : undefined;

  const batFirst =
    resolvedWinner === teamA?.id
      ? resolvedChoice === 'bat'
        ? teamA
        : teamB
      : resolvedChoice === 'bat'
      ? teamB
      : teamA;
  const bowlFirst = batFirst?.id === teamA?.id ? teamB : teamA;

  const cupLoaded = Boolean(cup);
  const requiredSize = cup?.size ?? MIN_PLAYERS_TO_START;
  const matchOvers = getEffectiveOvers(match, cup);
  const isKnockout = match?.stage === 'semi' || match?.stage === 'final';
  const canEditOvers = Boolean(isKnockout && !alreadyTossed && !isFinished);
  const shortTeam = useMemo(() => {
    if (!cupLoaded || !teamA || !teamB) return null;
    if (teamAPlayers.length !== requiredSize) {
      return { team: teamA, count: teamAPlayers.length };
    }
    if (teamBPlayers.length !== requiredSize) {
      return { team: teamB, count: teamBPlayers.length };
    }
    return null;
  }, [cupLoaded, teamA, teamB, teamAPlayers.length, teamBPlayers.length, requiredSize]);

  const handleUpdateOvers = useCallback(
    async (nextOvers: number) => {
      if (!match || !canEditOvers || savingOvers) return;
      if (nextOvers === matchOvers) return;
      setSavingOvers(true);
      try {
        const updated = await CreatorMatchesApi.updateMetadata(matchId, {
          revision: match.revision,
          overs: nextOvers,
        });
        queryClient.setQueryData(QueryKeys.match(matchId), updated);
        upsertFixtureInCaches(queryClient, cupId, {
          id: updated.id,
          cup: updated.cup,
          stage: updated.stage,
          bracketLabel:
            updated.stage === 'final' ? 'Final' : 'Semi-Final',
          a: updated.a,
          b: updated.b,
          time: updated.time,
          venue: updated.venue,
          video: updated.video,
          overs: updated.overs,
          status: updated.status,
          revision: updated.revision,
        });
      } catch (err) {
        Alert.alert('Could not update overs', getErrorMessage(err));
      } finally {
        setSavingOvers(false);
      }
    },
    [match, canEditOvers, savingOvers, matchOvers, matchId, queryClient, cupId],
  );

  const scheduleLabel = useMemo(() => {
    if (!match?.time) return undefined;
    return `${formatMatchDate(match.time)} · ${formatMatchTime(match.time)}`;
  }, [match?.time]);

  const handleSelectTeamA = useCallback(() => {
    if (!teamA || alreadyTossed) return;
    setWinner(teamA.id);
    setCoinNote(null);
  }, [teamA, alreadyTossed]);

  const handleSelectTeamB = useCallback(() => {
    if (!teamB || alreadyTossed) return;
    setWinner(teamB.id);
    setCoinNote(null);
  }, [teamB, alreadyTossed]);

  const handleFlipCoin = useCallback(() => {
    if (!teamA || !teamB || alreadyTossed) return;
    coinRotate.value = 0;
    coinRotate.value = withSequence(
      withTiming(360, { duration: 240 }),
      withTiming(720, { duration: 240 }),
    );
    const picked = Math.random() < 0.5 ? teamA : teamB;
    if (coinTimerRef.current) clearTimeout(coinTimerRef.current);
    coinTimerRef.current = setTimeout(() => {
      setWinner(picked.id);
      setCoinNote(`Coin flip picked ${picked.name}`);
    }, 260);
  }, [teamA, teamB, alreadyTossed, coinRotate]);

  const handleConfirm = useCallback(async () => {
    if (!match) return;
    if (isFinished) {
      navigation.replace(routes.MATCH_RESULT, { matchId, cupId });
      return;
    }
    if (hasStartedInnings) {
      navigation.replace(routes.LIVE_SCORING, { matchId, cupId });
      return;
    }
    if (alreadyTossed) {
      navigation.replace(routes.OPENING_PLAYERS, { matchId, cupId });
      return;
    }
    if (!resolvedWinner || shortTeam || submittingRef.current) return;

    submittingRef.current = true;
    setSaving(true);
    try {
      const updated = await CreatorMatchesApi.recordEvent(
        matchId,
        match.revision,
        { type: 'toss', winner: resolvedWinner, choice: resolvedChoice },
      );
      queryClient.setQueryData(QueryKeys.match(matchId), updated);
      upsertFixtureInCaches(queryClient, cupId, {
        id: updated.id,
        cup: updated.cup,
        stage: updated.stage,
        bracketLabel:
          updated.stage === 'final'
            ? 'Final'
            : updated.stage === 'semi'
            ? 'Semi-Final'
            : 'League',
        a: updated.a,
        b: updated.b,
        time: updated.time,
        venue: updated.venue,
        video: updated.video,
        status: updated.status,
        revision: updated.revision,
      });
      navigation.replace(routes.OPENING_PLAYERS, { matchId, cupId });
    } catch (err) {
      Alert.alert('Could not confirm toss', getErrorMessage(err));
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }, [
    match,
    isFinished,
    hasStartedInnings,
    alreadyTossed,
    resolvedWinner,
    resolvedChoice,
    shortTeam,
    matchId,
    cupId,
    navigation,
    queryClient,
  ]);

  const handleRetry = useCallback(() => {
    cupQuery.refetch();
    matchQuery.refetch();
  }, [cupQuery, matchQuery]);

  const isLoading =
    (!cup && cupQuery.isLoading) || (!match && matchQuery.isLoading);
  const hasError = (!cup && cupQuery.isError) || (!match && matchQuery.isError);
  const errorMessage = hasError
    ? getErrorMessage(matchQuery.error ?? cupQuery.error)
    : '';

  const pillLabel = isFinished
    ? 'Final'
    : hasStartedInnings
    ? 'Live'
    : alreadyTossed
    ? 'Toss done'
    : 'Step 1 / 2';

  const ctaTitle = isFinished
    ? 'View Match Results'
    : hasStartedInnings
    ? 'Resume Live Scoring'
    : alreadyTossed
    ? 'Select Opening Players'
    : 'Confirm Toss';

  const canPressCta =
    Boolean(match) &&
    (isFinished ||
      hasStartedInnings ||
      alreadyTossed ||
      (Boolean(resolvedWinner) && !shortTeam));

  return {
    matchId,
    cupId,
    cup,
    match,
    cupLoaded,
    teamA,
    teamB,
    teamACount: teamAPlayers.length,
    teamBCount: teamBPlayers.length,
    teamACaptain,
    teamBCaptain,
    winnerTeam,
    batFirst,
    bowlFirst,
    resolvedWinner,
    resolvedChoice,
    setChoice,
    coinNote,
    coinAnimStyle,
    alreadyTossed,
    isFinished,
    hasStartedInnings,
    shortTeam,
    requiredSize,
    matchOvers,
    isKnockout,
    canEditOvers,
    oversPickerOpen,
    setOversPickerOpen,
    savingOvers,
    handleUpdateOvers,
    scheduleLabel,
    saving,
    isLoading,
    hasError,
    errorMessage,
    pillLabel,
    ctaTitle,
    canPressCta,
    handleSelectTeamA,
    handleSelectTeamB,
    handleFlipCoin,
    handleConfirm,
    handleRetry,
  };
}
