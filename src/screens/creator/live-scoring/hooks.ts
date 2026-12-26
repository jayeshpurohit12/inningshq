import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { CreatorMatchesApi } from '../../../apis/creator/matches';
import type { SelectOption } from '../../../components/common/select-modal';
import type { ExtraKey } from '../../../components/creator/scoring-pad/interfaces';
import type { RetireConfirmPayload } from '../../../components/creator/retire-sheet/interfaces';
import type {
  BowlerEligibility,
  WicketConfirmPayload,
} from '../../../components/creator/wicket-sheet/interfaces';
import { setMatchOptimistic } from '../../../hooks/useGlobalLiveFeed';
import { useLiveMatch } from '../../../hooks/useLiveMatch';
import {
  QueryKeys,
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import { getEffectiveOvers } from '../../../constants/Tournament';
import type { MatchSnapshot, ScoreEvent } from '../../../types/api';
import {
  formatOvers,
  formatRoleLabel,
  formatStageLabel,
} from '../../../utils/cricket';
import { ApiError, getErrorMessage } from '../../../utils/error';
import { transitionMatchToFinished } from '../../../utils/queryCache';
import {
  applyOptimisticEvent,
  getRetiredHurtBatters,
  getUnusedBatters,
} from '../../../utils/scoring';
import type { ExtraModalKind, Props } from './interfaces';
import routes from '../../../routes';

export function getExtraPresets(
  kind: ExtraModalKind | null,
): readonly number[] {
  if (kind === 'sevenPlus') return [7, 8, 9, 10];
  if (kind === 'bye' || kind === 'legBye') return [1, 2, 3, 4];
  return [0, 1, 2, 3, 4, 6];
}

export function useLiveScoringScreen({ route, navigation }: Props) {
  const { matchId, cupId } = route.params;
  const queryClient = useQueryClient();

  const cupQuery = useCupDetailsQuery(cupId);
  const matchQuery = useMatchSnapshotQuery(matchId);
  const cup = cupQuery.data;
  const match = matchQuery.data;

  const optimisticActiveRef = useRef(false);
  const confirmedSnapRef = useRef<MatchSnapshot | null>(null);
  const queueRef = useRef<ScoreEvent[]>([]);
  const flushingRef = useRef(false);
  const undoStackRef = useRef<MatchSnapshot[]>([]);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      setMatchOptimistic(matchId, false);
    };
  }, [matchId]);

  useLiveMatch(
    matchId,
    Boolean(match && match.status !== 'finished'),
    optimisticActiveRef,
  );

  // Keep confirmedSnapRef synced with server snapshots whenever no local taps are queued.
  useEffect(() => {
    if (!match || optimisticActiveRef.current) return;
    if (
      !confirmedSnapRef.current ||
      match.revision >= confirmedSnapRef.current.revision
    ) {
      confirmedSnapRef.current = match;
    }
  }, [match]);

  const [pendingCount, setPendingCount] = useState(0);
  const [activeView, setActiveView] = useState<'pad' | 'scorecard'>('pad');
  const [wicketOpen, setWicketOpen] = useState(false);
  const [retireOpen, setRetireOpen] = useState(false);
  const [retiredPromptDismissed, setRetiredPromptDismissed] = useState(false);
  const [extraModal, setExtraModal] = useState<ExtraModalKind | null>(null);
  const [extraRunsText, setExtraRunsText] = useState('0');
  const [extraOffBat, setExtraOffBat] = useState(true);
  const [replacePicker, setReplacePicker] = useState<
    null | 'batter' | 'bowler'
  >(null);

  const inningsList = match?.state.innings;
  const innings = inningsList?.at(-1);
  const players = useMemo(() => cup?.players ?? [], [cup?.players]);
  const teams = useMemo(() => cup?.teams ?? [], [cup?.teams]);

  const batTeam = useMemo(
    () => teams.find(t => t.id === innings?.team),
    [teams, innings?.team],
  );
  const bowlTeam = useMemo(
    () => teams.find(t => t.id === innings?.field),
    [teams, innings?.field],
  );

  const striker = useMemo(
    () => players.find(p => p.id === innings?.striker) ?? null,
    [players, innings?.striker],
  );
  const partner = useMemo(
    () => players.find(p => p.id === innings?.partner) ?? null,
    [players, innings?.partner],
  );
  const bowler = useMemo(
    () => players.find(p => p.id === innings?.bowler) ?? null,
    [players, innings?.bowler],
  );

  const unusedBatters = useMemo(
    () => getUnusedBatters(innings, players, cup?.size ?? 11, inningsList),
    [innings, players, cup?.size, inningsList],
  );

  const retiredHurtBatters = useMemo(
    () => getRetiredHurtBatters(innings, players),
    [innings, players],
  );

  const retiredBatterIds = useMemo(
    () => new Set(retiredHurtBatters.map(p => p.id)),
    [retiredHurtBatters],
  );

  const availableBatters = useMemo(
    () => [...unusedBatters, ...retiredHurtBatters],
    [unusedBatters, retiredHurtBatters],
  );

  const awaitingRetiredReturn = Boolean(
    innings?.started &&
      !innings.closed &&
      (!innings.striker || !innings.partner) &&
      unusedBatters.length === 0 &&
      retiredHurtBatters.length > 0,
  );

  const wasAwaitingReturnRef = useRef(false);
  useEffect(() => {
    if (awaitingRetiredReturn && !wasAwaitingReturnRef.current) {
      setRetiredPromptDismissed(false);
    }
    wasAwaitingReturnRef.current = awaitingRetiredReturn;
  }, [awaitingRetiredReturn]);

  const fieldingTeam = useMemo(
    () => players.filter(p => p.team === innings?.field),
    [players, innings?.field],
  );

  const matchOvers = getEffectiveOvers(match, cup);
  const totalOvers = innings?.superOver ? 1 : matchOvers;
  const totalBalls = totalOvers * 6;
  const maxWickets = innings?.superOver
    ? Math.min(2, Math.max((cup?.size ?? 11) - 1, 1))
    : Math.max((cup?.size ?? 11) - 1, 1);

  // Mirror backend bowler eligibility & quota rules so invalid picks never appear.
  const eligibleBowlers = useMemo<BowlerEligibility[]>(() => {
    if (!innings || !cup) return [];
    const baseQuotaOvers = Math.floor(matchOvers / 5);
    const bonusSlots = matchOvers % 5;
    const bonusUsed = Object.values(innings.bowl).filter(
      b => b.balls > baseQuotaOvers * 6,
    ).length;
    const prevSuperOver = innings.superOver
      ? inningsList
          ?.slice(0, -1)
          .filter(y => y.superOver && y.field === innings.field)
          .at(-1)
      : undefined;

    const blockedBowlerId = innings.bowler ?? innings.lastBowler;

    return fieldingTeam
      .map(p => {
        const line = innings.bowl[String(p.id)];
        const ballsBowled = line?.balls ?? 0;
        const oversBowled = ballsBowled / 6;
        const isPrevious = p.id === blockedBowlerId;
        const blockedSuperOver = Boolean(prevSuperOver?.bowl[String(p.id)]);
        const quotaExhausted = innings.superOver
          ? blockedSuperOver
          : !(
              oversBowled < baseQuotaOvers ||
              (oversBowled === baseQuotaOvers && bonusUsed < bonusSlots)
            );
        return {
          id: p.id,
          name: p.name,
          oversLabel: line
            ? `${formatOvers(line.balls)} ov · ${line.wickets}/${line.runs}`
            : 'Yet to bowl',
          quotaExhausted,
          isPrevious,
        };
      })
      .filter(b => !b.isPrevious && !b.quotaExhausted);
  }, [innings, inningsList, cup, matchOvers, fieldingTeam]);

  useEffect(() => {
    if (!match || pendingCount > 0) return;
    if (match.status === 'finished') {
      navigation.replace(routes.MATCH_RESULT, { matchId, cupId });
    } else if (innings && !innings.started) {
      if (innings.superOver) {
        navigation.replace(routes.SUPER_OVER, { matchId, cupId });
      } else {
        navigation.replace(routes.OPENING_PLAYERS, { matchId, cupId });
      }
    }
  }, [match, innings, pendingCount, matchId, cupId, navigation]);

  const flushQueue = useCallback(async () => {
    if (flushingRef.current) return;
    flushingRef.current = true;
    try {
      while (queueRef.current.length > 0) {
        const event = queueRef.current.shift()!;
        const base =
          confirmedSnapRef.current ??
          queryClient.getQueryData<MatchSnapshot>(QueryKeys.match(matchId));
        if (!base) {
          queueRef.current = [];
          break;
        }
        try {
          const updated = await CreatorMatchesApi.recordEvent(
            matchId,
            base.revision,
            event,
          );
          confirmedSnapRef.current = updated;
          if (queueRef.current.length === 0) {
            optimisticActiveRef.current = false;
            setMatchOptimistic(matchId, false);
            queryClient.setQueryData(QueryKeys.match(matchId), updated);
            if (updated.status === 'finished') {
              transitionMatchToFinished(queryClient, updated);
              queryClient.invalidateQueries({ queryKey: QueryKeys.cup(cupId) });
              queryClient.invalidateQueries({
                queryKey: QueryKeys.cupStats(cupId),
              });
            }
          }
          if (mountedRef.current) {
            setPendingCount(queueRef.current.length);
          }
        } catch (err) {
          queueRef.current = [];
          undoStackRef.current = [];
          optimisticActiveRef.current = false;
          setMatchOptimistic(matchId, false);
          if (confirmedSnapRef.current) {
            queryClient.setQueryData(
              QueryKeys.match(matchId),
              confirmedSnapRef.current,
            );
          }
          queryClient.invalidateQueries({ queryKey: QueryKeys.match(matchId) });
          if (mountedRef.current) {
            setPendingCount(0);
            const isTimeout = err instanceof ApiError && err.status === 408;
            Alert.alert(
              isTimeout ? 'Sync delayed' : 'Scoring error',
              isTimeout
                ? 'Connection is slow — syncing latest match state. Check the score before tapping again.'
                : getErrorMessage(err),
            );
          }
          break;
        }
      }
    } finally {
      flushingRef.current = false;
      if (queueRef.current.length === 0) {
        optimisticActiveRef.current = false;
        setMatchOptimistic(matchId, false);
        if (mountedRef.current) setPendingCount(0);
      }
    }
  }, [matchId, cupId, queryClient]);

  const sendEvent = useCallback(
    (event: ScoreEvent) => {
      const current =
        queryClient.getQueryData<MatchSnapshot>(QueryKeys.match(matchId)) ??
        match;
      if (!current) return null;

      if (!confirmedSnapRef.current && !optimisticActiveRef.current) {
        confirmedSnapRef.current = current;
      }

      let optimistic: MatchSnapshot | null = null;
      if (event.type === 'undo') {
        const previous = undoStackRef.current.pop();
        if (previous) {
          optimistic = previous;
          queryClient.setQueryData(QueryKeys.match(matchId), previous);
        }
      } else if (cup) {
        optimistic = applyOptimisticEvent(
          current,
          event,
          {
            overs: matchOvers,
            size: cup.size,
          },
          players,
        );
        if (optimistic) {
          undoStackRef.current.push(current);
          if (undoStackRef.current.length > 20) undoStackRef.current.shift();
          queryClient.setQueryData(QueryKeys.match(matchId), optimistic);
        }
      }

      queueRef.current.push(event);
      optimisticActiveRef.current = true;
      setMatchOptimistic(matchId, true);
      setPendingCount(queueRef.current.length);
      flushQueue();
      return optimistic;
    },
    [match, matchId, cup, matchOvers, players, queryClient, flushQueue],
  );

  const handleRun = useCallback(
    (runs: number) => {
      sendEvent({ type: 'ball', runs });
    },
    [sendEvent],
  );

  const handleExtraPress = useCallback(
    (extra: ExtraKey) => {
      if (extra === 'penalty') {
        sendEvent({ type: 'ball', extra: 'penalty', runs: 5 });
        return;
      }
      setExtraOffBat(true);
      setExtraRunsText(extra === 'bye' || extra === 'legBye' ? '1' : '0');
      setExtraModal(extra);
    },
    [sendEvent],
  );

  const parsedExtraRuns = Math.max(
    0,
    Math.min(30, parseInt(extraRunsText, 10) || 0),
  );
  const extraNeedsMinOne =
    (extraModal === 'bye' || extraModal === 'legBye') && parsedExtraRuns === 0;
  const extraTotalPreview =
    extraModal === 'wide' || extraModal === 'noBall'
      ? parsedExtraRuns + 1
      : extraModal === 'sevenPlus'
      ? Math.max(7, parsedExtraRuns)
      : parsedExtraRuns;

  const confirmExtraModal = useCallback(() => {
    if (!extraModal || extraNeedsMinOne) return;
    if (extraModal === 'sevenPlus') {
      sendEvent({ type: 'ball', runs: Math.max(7, parsedExtraRuns) });
    } else if (extraModal === 'noBall') {
      sendEvent({
        type: 'ball',
        extra: 'noBall',
        runs: parsedExtraRuns,
        offBat: extraOffBat,
      });
    } else {
      sendEvent({ type: 'ball', extra: extraModal, runs: parsedExtraRuns });
    }
    setExtraModal(null);
  }, [extraModal, extraNeedsMinOne, parsedExtraRuns, extraOffBat, sendEvent]);

  const handleWicketConfirm = useCallback(
    (payload: WicketConfirmPayload) => {
      setWicketOpen(false);
      const afterBall = sendEvent({
        type: 'ball',
        runs: payload.runs,
        wicket: payload.wicket,
        out: payload.out,
        ...(payload.extra ? { extra: payload.extra } : {}),
        ...(payload.extra === 'noBall' && payload.offBat !== undefined
          ? { offBat: payload.offBat }
          : {}),
        ...(payload.fielder ? { fielder: payload.fielder } : {}),
      });
      if (!afterBall || afterBall.status === 'finished') return;
      const latestInn = afterBall.state.innings?.at(-1);
      if (!latestInn?.started) return;
      const needBatter =
        (!latestInn.striker || !latestInn.partner) && payload.incomingBatter;
      const needBowler = !latestInn.bowler && payload.nextBowler;
      if (needBatter || needBowler) {
        sendEvent({
          type: 'change',
          ...(needBatter ? { batter: payload.incomingBatter } : {}),
          ...(needBowler ? { bowler: payload.nextBowler } : {}),
        });
      }
    },
    [sendEvent],
  );

  const strikerLine = striker ? innings?.bat[String(striker.id)] : undefined;
  const partnerLine = partner ? innings?.bat[String(partner.id)] : undefined;
  const bowlerLine = bowler ? innings?.bowl[String(bowler.id)] : undefined;

  const currentBalls = innings?.balls ?? 0;
  const currentRuns = innings?.runs ?? 0;
  const currentWickets = innings?.wickets ?? 0;
  const target = innings?.target ?? 0;
  const ballsLeft = Math.max(totalBalls - currentBalls, 0);
  const runsNeeded = target > 0 ? Math.max(target - currentRuns, 0) : 0;
  const crr =
    currentBalls > 0 ? ((currentRuns * 6) / currentBalls).toFixed(2) : '0.00';
  const rrr =
    target > 0 && ballsLeft > 0
      ? ((runsNeeded * 6) / ballsLeft).toFixed(2)
      : null;

  const needsBatterChange = Boolean(
    innings?.started && (!innings.striker || !innings.partner),
  );
  const needsBowlerChange = Boolean(innings?.started && !innings.bowler);

  const handleRetireConfirm = useCallback(
    (payload: RetireConfirmPayload) => {
      setRetireOpen(false);
      const afterRetire = sendEvent({
        type: 'retire',
        batter: payload.batter,
        kind: payload.kind,
      });
      if (!afterRetire || afterRetire.status === 'finished') return;
      const latestInn = afterRetire.state.innings?.at(-1);
      if (!latestInn?.started || !payload.incomingBatter) return;
      if (!latestInn.striker || !latestInn.partner) {
        sendEvent({ type: 'change', batter: payload.incomingBatter });
      }
    },
    [sendEvent],
  );

  const handleRetiredReturn = useCallback(
    (playerId: number) => {
      setRetiredPromptDismissed(true);
      sendEvent({ type: 'change', batter: playerId });
    },
    [sendEvent],
  );

  const handleEndInnings = useCallback(() => {
    setRetiredPromptDismissed(true);
    sendEvent({ type: 'endInnings' });
  }, [sendEvent]);

  const canRetire = Boolean(
    innings?.started && !innings.closed && striker && partner,
  );

  const batterOptions = useMemo<SelectOption<number>[]>(
    () => [
      ...unusedBatters.map(p => ({
        label: p.name,
        subtitle: formatRoleLabel(p.role),
        value: p.id,
      })),
      ...retiredHurtBatters.map(p => ({
        label: `${p.name} (Returning)`,
        subtitle: 'Retired hurt · can resume',
        value: p.id,
      })),
    ],
    [unusedBatters, retiredHurtBatters],
  );
  const bowlerOptions = useMemo<SelectOption<number>[]>(
    () =>
      eligibleBowlers.map(b => ({
        label: b.name,
        subtitle: b.oversLabel,
        value: b.id,
      })),
    [eligibleBowlers],
  );

  const stageLabel = formatStageLabel(match?.stage).toUpperCase();

  const isLoading =
    (!cup && cupQuery.isLoading) || (!match && matchQuery.isLoading);
  const hasError = (!cup && cupQuery.isError) || (!match && matchQuery.isError);
  const errorMessage = hasError
    ? getErrorMessage(matchQuery.error ?? cupQuery.error)
    : '';

  const handleRetry = useCallback(() => {
    cupQuery.refetch();
    matchQuery.refetch();
  }, [cupQuery, matchQuery]);

  return {
    cup,
    match,
    inningsList,
    innings,
    players,
    teams,
    batTeam,
    bowlTeam,
    striker,
    partner,
    bowler,
    strikerLine,
    partnerLine,
    bowlerLine,
    availableBatters,
    unusedBatters,
    retiredHurtBatters,
    retiredBatterIds,
    awaitingRetiredReturn,
    retiredReturnVisible: awaitingRetiredReturn && !retiredPromptDismissed,
    setRetiredPromptDismissed,
    canRetire,
    fieldingTeam,
    eligibleBowlers,
    batterOptions,
    bowlerOptions,
    totalOvers,
    totalBalls,
    maxWickets,
    currentBalls,
    currentRuns,
    currentWickets,
    target,
    ballsLeft,
    runsNeeded,
    crr,
    rrr,
    stageLabel,
    needsBatterChange,
    needsBowlerChange,
    pendingCount,
    activeView,
    setActiveView,
    wicketOpen,
    setWicketOpen,
    retireOpen,
    setRetireOpen,
    extraModal,
    setExtraModal,
    extraRunsText,
    setExtraRunsText,
    extraOffBat,
    setExtraOffBat,
    parsedExtraRuns,
    extraNeedsMinOne,
    extraTotalPreview,
    replacePicker,
    setReplacePicker,
    isLoading,
    hasError,
    errorMessage,
    sendEvent,
    handleRun,
    handleExtraPress,
    confirmExtraModal,
    handleWicketConfirm,
    handleRetireConfirm,
    handleRetiredReturn,
    handleEndInnings,
    handleRetry,
  };
}
