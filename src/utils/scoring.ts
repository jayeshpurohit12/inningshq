import type {
  InningsState,
  MatchSnapshot,
  RecentDelivery,
  ScoreEvent,
} from '../types/api';

export interface ScoringRules {
  overs: number;
  size: number;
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

function cloneSnapshot(snap: MatchSnapshot): MatchSnapshot {
  return JSON.parse(JSON.stringify(snap)) as MatchSnapshot;
}

export function applyOptimisticEvent(
  current: MatchSnapshot,
  event: ScoreEvent,
  rules: ScoringRules,
): MatchSnapshot | null {
  if (event.type !== 'ball' && event.type !== 'change') return null;
  if (current.state.winner) return null;

  const next = cloneSnapshot(current);
  const inningsList = next.state.innings;
  if (!inningsList?.length) return null;

  const x = inningsList[inningsList.length - 1];
  if (!x.started) return null;

  if (event.type === 'change') {
    if (!event.batter && !event.bowler) return null;
    if (event.batter) {
      if (x.striker && x.partner) return null;
      const bKey = String(event.batter);
      if (x.bat[bKey]) return null;
      x.bat[bKey] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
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
  const batter =
    x.bat[strikerKey] ??
    (x.bat[strikerKey] = { runs: 0, balls: 0, fours: 0, sixes: 0 });
  const bowler =
    x.bowl[bowlerKey] ??
    (x.bowl[bowlerKey] = { runs: 0, balls: 0, wickets: 0 });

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
    if (!x.bat[outKey]) {
      x.bat[outKey] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
    }
    x.bat[outKey].out = {
      kind: wicket,
      bowler: x.bowler,
      ...(event.fielder ? { fielder: event.fielder } : {}),
    };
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

  const maxWickets = x.superOver ? 2 : rules.size - 1;
  const maxBalls = 6 * (x.superOver ? 1 : rules.overs);

  if (
    (x.target > 0 && x.runs >= x.target) ||
    x.wickets >= maxWickets ||
    x.balls >= maxBalls
  ) {
    x.closed = true;
    if (!x.target) {
      inningsList.push(createInnings(x.field, x.team, x.runs + 1, x.superOver));
    } else if (x.runs === x.target - 1) {
      inningsList.push(createInnings(x.team, x.field, 0, true));
    } else {
      next.state.winner = x.runs >= x.target ? x.team : x.field;
      next.status = 'finished';
    }
  } else if (legal && x.balls % 6 === 0) {
    swap();
    x.lastBowler = x.bowler;
    x.bowler = null;
  }

  next.revision += 1;
  return next;
}
