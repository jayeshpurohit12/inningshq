import type {
  InningsState,
  MatchSnapshot,
  Player,
  RecentDelivery,
  ScoreEvent,
} from '../types/api';

export interface ScoringRules {
  overs: number;
  size: number;
}

export function getUnusedBatters(
  innings: InningsState | undefined,
  players: readonly Player[],
  size: number,
  inningsList: readonly InningsState[] = [],
): Player[] {
  if (!innings) return [];
  const previousSuperOvers = innings.superOver
    ? inningsList.slice(0, -1).filter(y => y.superOver)
    : [];
  const remainingSlots = innings.superOver
    ? Infinity
    : Math.max(size - Object.keys(innings.bat).length, 0);
  if (remainingSlots <= 0) return [];
  return players.filter(p => {
    if (p.team !== innings.team || innings.bat[String(p.id)]) return false;
    if (
      innings.superOver &&
      previousSuperOvers.some(y => y.bat[String(p.id)]?.out)
    ) {
      return false;
    }
    return true;
  });
}

export function getRetiredHurtBatters(
  innings: InningsState | undefined,
  players: readonly Player[],
  excludeId?: number,
): Player[] {
  if (!innings) return [];
  return players.filter(p => {
    if (p.team !== innings.team || p.id === excludeId) return false;
    if (p.id === innings.striker || p.id === innings.partner) return false;
    const line = innings.bat[String(p.id)];
    return Boolean(line?.retiredHurt && !line.out);
  });
}

function createInnings(
  team: number,
  field: number,
  target = 0,
  superOver = false,
): InningsState {
  return {
    team,
    field,
    target,
    superOver,
    runs: 0,
    balls: 0,
    wickets: 0,
    extras: 0,
    bat: {},
    bowl: {},
    freeHit: false,
    recent: [],
  };
}

function cloneActiveInnings(
  current: MatchSnapshot,
): {
  next: MatchSnapshot;
  inningsList: InningsState[];
  x: InningsState;
} | null {
  const srcList = current.state.innings;
  if (!srcList?.length) return null;
  const lastIdx = srcList.length - 1;
  const srcInn = srcList[lastIdx];
  const x: InningsState = {
    ...srcInn,
    bat: { ...srcInn.bat },
    bowl: { ...srcInn.bowl },
    recent: [...srcInn.recent],
  };
  const inningsList = srcList.slice();
  inningsList[lastIdx] = x;
  const next: MatchSnapshot = {
    ...current,
    state: {
      ...current.state,
      innings: inningsList,
    },
  };
  return { next, inningsList, x };
}

function closeInnings(
  next: MatchSnapshot,
  inningsList: InningsState[],
  x: InningsState,
  allOut = false,
) {
  x.closed = true;
  if (allOut) x.allOut = true;
  if (!x.target) {
    inningsList.push(createInnings(x.field, x.team, x.runs + 1, x.superOver));
  } else if (x.runs === x.target - 1) {
    inningsList.push(createInnings(x.team, x.field, 0, true));
  } else {
    next.state.winner = x.runs >= x.target ? x.team : x.field;
    next.status = 'finished';
  }
}

export function applyOptimisticEvent(
  current: MatchSnapshot,
  event: ScoreEvent,
  rules: ScoringRules,
  players?: readonly Player[],
): MatchSnapshot | null {
  if (
    event.type !== 'ball' &&
    event.type !== 'change' &&
    event.type !== 'retire' &&
    event.type !== 'endInnings'
  ) {
    return null;
  }
  if (current.state.winner) return null;

  const cloned = cloneActiveInnings(current);
  if (!cloned) return null;
  const { next, inningsList, x } = cloned;
  if (!x.started) return null;

  const maxWickets = x.superOver ? Math.min(2, rules.size - 1) : rules.size - 1;

  if (event.type === 'change') {
    if (!event.batter && !event.bowler) return null;
    if (event.batter) {
      if (x.striker && x.partner) return null;
      const bKey = String(event.batter);
      const existing = x.bat[bKey];
      const isReturning = Boolean(
        existing?.retiredHurt &&
          !existing.out &&
          event.batter !== x.striker &&
          event.batter !== x.partner,
      );
      if (existing && !isReturning) return null;
      if (isReturning) {
        const nextLine = { ...existing };
        delete nextLine.retiredHurt;
        x.bat[bKey] = nextLine;
      } else {
        if (!x.superOver && Object.keys(x.bat).length >= rules.size) {
          return null;
        }
        x.bat[bKey] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
      }
      if (x.striker) {
        x.partner = event.batter;
      } else {
        x.striker = event.batter;
      }
      x.lastBatterIn = event.batter;
    }
    if (event.bowler) {
      if (x.bowler) return null;
      const bwKey = String(event.bowler);
      x.bowler = event.bowler;
      if (!x.bowl[bwKey]) {
        x.bowl[bwKey] = { runs: 0, balls: 0, wickets: 0 };
      }
    }
    next.revision += 1;
    return next;
  }

  if (event.type === 'retire') {
    if (!x.striker || !x.partner) return null;
    if (event.batter !== x.striker && event.batter !== x.partner) return null;
    const bKey = String(event.batter);
    const srcLine = x.bat[bKey];
    if (!srcLine || srcLine.out) return null;
    const line = { ...srcLine };
    x.bat[bKey] = line;
    if (event.batter === x.striker) x.striker = null;
    else x.partner = null;
    if (event.kind === 'retiredOut') {
      x.wickets += 1;
      line.out = { kind: 'retiredOut' };
      if (x.wickets >= maxWickets) {
        closeInnings(next, inningsList, x, true);
      }
    } else {
      line.retiredHurt = true;
      const unusedCount = players
        ? getUnusedBatters(x, players, rules.size, inningsList).length
        : Math.max(rules.size - Object.keys(x.bat).length, 0);
      const otherRetiredCount = Object.entries(x.bat).filter(
        ([idStr, entry]) =>
          entry.retiredHurt &&
          !entry.out &&
          Number(idStr) !== x.striker &&
          Number(idStr) !== x.partner &&
          Number(idStr) !== event.batter,
      ).length;
      if (unusedCount === 0 && otherRetiredCount === 0) {
        closeInnings(next, inningsList, x, true);
      }
    }
    next.revision += 1;
    return next;
  }

  if (event.type === 'endInnings') {
    if (x.closed || (x.striker && x.partner)) return null;
    const retiredEntries = Object.entries(x.bat).filter(
      ([idStr, entry]) =>
        entry.retiredHurt &&
        !entry.out &&
        Number(idStr) !== x.striker &&
        Number(idStr) !== x.partner,
    );
    if (!retiredEntries.length) return null;
    const unusedCount = players
      ? getUnusedBatters(x, players, rules.size, inningsList).length
      : Math.max(rules.size - Object.keys(x.bat).length, 0);
    if (unusedCount > 0) return null;
    for (const [idStr, entry] of retiredEntries) {
      const nextLine = { ...entry, retiredAbsent: true };
      delete nextLine.retiredHurt;
      x.bat[idStr] = nextLine;
    }
    closeInnings(next, inningsList, x, true);
    next.revision += 1;
    return next;
  }

  if (!x.striker || !x.partner || !x.bowler) return null;

  const extra = event.extra;
  const runs = event.runs ?? 0;
  const offBat = event.offBat ?? true;
  const wicket = event.wicket;
  const wide = extra === 'wide';
  const nb = extra === 'noBall';
  const penalty = extra === 'penalty';
  const legal = !wide && !nb && !penalty;
  const batRuns = !extra || (nb && offBat) ? runs : 0;
  const total = runs + Number(wide || nb);
  const out = event.out ?? x.striker;

  if (penalty && (runs !== 5 || wicket)) return null;
  if ((extra === 'bye' || extra === 'legBye') && runs <= 0) return null;
  if (wicket && x.target > 0 && x.runs + total >= x.target) return null;

  const strikerKey = String(x.striker);
  const bowlerKey = String(x.bowler);
  const batter = x.bat[strikerKey]
    ? { ...x.bat[strikerKey] }
    : { runs: 0, balls: 0, fours: 0, sixes: 0 };
  x.bat[strikerKey] = batter;
  const bowler = x.bowl[bowlerKey]
    ? { ...x.bowl[bowlerKey] }
    : { runs: 0, balls: 0, wickets: 0 };
  x.bowl[bowlerKey] = bowler;

  const prevBatterRuns = batter.runs;
  batter.runs += batRuns;
  if (!wide && !penalty) batter.balls += 1;
  if (batRuns === 4) batter.fours += 1;
  if (batRuns === 6) batter.sixes += 1;

  x.runs += total;
  x.extras += total - batRuns;
  bowler.runs += wide ? total : nb ? 1 + batRuns : batRuns;
  x.lastBatterIn = null;

  if (legal) {
    x.balls += 1;
    bowler.balls += 1;
    x.freeHit = false;
  }
  if (nb) x.freeHit = true;

  if (wicket) {
    x.wickets += 1;
    const outKey = String(out);
    const outLine = x.bat[outKey]
      ? { ...x.bat[outKey] }
      : { runs: 0, balls: 0, fours: 0, sixes: 0 };
    outLine.out = {
      kind: wicket,
      bowler: x.bowler,
      ...(event.fielder ? { fielder: event.fielder } : {}),
    };
    x.bat[outKey] = outLine;
    if (wicket !== 'runOut') bowler.wickets += 1;
    if (out === x.striker) x.striker = null;
    else x.partner = null;
  }

  const swap = () => {
    const tmp = x.striker;
    x.striker = x.partner;
    x.partner = tmp;
  };
  if (!penalty && runs % 2 === 1) swap();

  const milestone: 50 | 100 | undefined =
    prevBatterRuns < 100 && batter.runs >= 100
      ? 100
      : prevBatterRuns < 50 && batter.runs >= 50
      ? 50
      : undefined;
  const overCompleted = legal && x.balls % 6 === 0 ? x.balls / 6 : undefined;

  const delivery: RecentDelivery = {
    total,
    batRuns,
    ...(extra ? { extra } : {}),
    ...(wicket ? { wicket } : {}),
    balls: x.balls,
    ...(wicket ? { out } : {}),
    ...(wicket && event.fielder ? { fielder: event.fielder } : {}),
    ...(milestone ? { milestone } : {}),
    ...(overCompleted ? { overCompleted } : {}),
  };
  x.recent = [...x.recent, delivery].slice(-12);

  const maxBalls = 6 * (x.superOver ? 1 : rules.overs);

  const targetReached = x.target > 0 && x.runs >= x.target;
  const isAllOut = !targetReached && x.wickets >= maxWickets;
  if (targetReached || x.wickets >= maxWickets || x.balls >= maxBalls) {
    closeInnings(next, inningsList, x, isAllOut);
  } else if (legal && x.balls % 6 === 0) {
    swap();
    x.lastBowler = x.bowler;
    x.bowler = null;
  }

  next.revision += 1;
  return next;
}
