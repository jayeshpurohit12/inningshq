import type { MatchSnapshot } from '../src/types/api';
import { applyOptimisticEvent } from '../src/utils/scoring';

const baseSnap: MatchSnapshot = {
  id: 1,
  cup: 10,
  stage: 'league',
  a: 100,
  b: 200,
  time: null,
  venue: 'Ground A',
  video: null,
  status: 'live',
  revision: 2,
  state: {
    toss: { type: 'toss', winner: 100, choice: 'bat' },
    innings: [
      {
        team: 100,
        field: 200,
        target: 0,
        superOver: false,
        started: true,
        runs: 0,
        balls: 0,
        wickets: 0,
        extras: 0,
        freeHit: false,
        striker: 1,
        partner: 2,
        bowler: 20,
        bat: {
          '1': { runs: 0, balls: 0, fours: 0, sixes: 0 },
          '2': { runs: 0, balls: 0, fours: 0, sixes: 0 },
        },
        bowl: {
          '20': { runs: 0, balls: 0, wickets: 0 },
        },
        recent: [],
      },
    ],
  },
};

const rules = { overs: 2, size: 4 };

describe('applyOptimisticEvent', () => {
  it('updates runs, boundary counts, overs, and rotates strike without mutating input', () => {
    const afterFour = applyOptimisticEvent(
      baseSnap,
      { type: 'ball', runs: 4 },
      rules,
    )!;
    const inn1 = afterFour.state.innings![0];
    expect(inn1.runs).toBe(4);
    expect(inn1.balls).toBe(1);
    expect(inn1.bat['1']).toEqual({ runs: 4, balls: 1, fours: 1, sixes: 0 });
    expect(inn1.striker).toBe(1);
    expect(afterFour.revision).toBe(3);

    // Original cache snapshot must stay untouched
    expect(baseSnap.state.innings![0].runs).toBe(0);
    expect(baseSnap.revision).toBe(2);

    const afterSingle = applyOptimisticEvent(
      afterFour,
      { type: 'ball', runs: 1 },
      rules,
    )!;
    const inn2 = afterSingle.state.innings![0];
    expect(inn2.runs).toBe(5);
    expect(inn2.balls).toBe(2);
    expect(inn2.striker).toBe(2);
    expect(inn2.partner).toBe(1);
  });

  it('handles No Ball free hit and keeps legal ball count unchanged', () => {
    const afterNb = applyOptimisticEvent(
      baseSnap,
      { type: 'ball', extra: 'noBall', runs: 2, offBat: true },
      rules,
    )!;
    const inn = afterNb.state.innings![0];
    expect(inn.runs).toBe(3);
    expect(inn.extras).toBe(1);
    expect(inn.balls).toBe(0);
    expect(inn.freeHit).toBe(true);
    expect(inn.bat['1'].runs).toBe(2);
    expect(inn.bowl['20'].runs).toBe(3);
    expect(inn.bowl['20'].balls).toBe(0);
  });

  it('handles Caught wicket followed immediately by incoming batter change', () => {
    const afterWicket = applyOptimisticEvent(
      baseSnap,
      { type: 'ball', runs: 0, wicket: 'caught', out: 1, fielder: 21 },
      rules,
    )!;
    const innW = afterWicket.state.innings![0];
    expect(innW.wickets).toBe(1);
    expect(innW.striker).toBeNull();
    expect(innW.bat['1'].out).toEqual({
      kind: 'caught',
      bowler: 20,
      fielder: 21,
    });
    expect(innW.bowl['20'].wickets).toBe(1);

    const afterChange = applyOptimisticEvent(
      afterWicket,
      { type: 'change', batter: 3 },
      rules,
    )!;
    const innC = afterChange.state.innings![0];
    expect(innC.striker).toBe(3);
    expect(innC.lastBatterIn).toBe(3);
    expect(innC.bat['3']).toEqual({ runs: 0, balls: 0, fours: 0, sixes: 0 });
  });

  it('swaps strike and clears bowler at over end', () => {
    let snap = baseSnap;
    for (let i = 0; i < 6; i += 1) {
      snap = applyOptimisticEvent(snap, { type: 'ball', runs: 0 }, rules)!;
    }
    const inn = snap.state.innings![0];
    expect(inn.balls).toBe(6);
    expect(inn.striker).toBe(2);
    expect(inn.partner).toBe(1);
    expect(inn.lastBowler).toBe(20);
    expect(inn.bowler).toBeNull();
    expect(inn.recent[5].overCompleted).toBe(1);
  });

  it('transitions to 2nd innings when all out', () => {
    let snap = baseSnap;
    snap = applyOptimisticEvent(
      snap,
      { type: 'ball', runs: 0, wicket: 'bowled', out: 1 },
      rules,
    )!;
    snap = applyOptimisticEvent(snap, { type: 'change', batter: 3 }, rules)!;
    snap = applyOptimisticEvent(
      snap,
      { type: 'ball', runs: 0, wicket: 'bowled', out: 3 },
      rules,
    )!;
    snap = applyOptimisticEvent(snap, { type: 'change', batter: 4 }, rules)!;
    snap = applyOptimisticEvent(
      snap,
      { type: 'ball', runs: 0, wicket: 'bowled', out: 4 },
      rules,
    )!;
    expect(snap.state.innings).toHaveLength(2);
    expect(snap.state.innings![0].closed).toBe(true);
    expect(snap.state.innings![1].team).toBe(200);
    expect(snap.state.innings![1].target).toBe(1);
  });

  it('supports retired hurt mid-innings return without losing runs or adding a wicket', () => {
    const players = [
      { id: 1, team: 100, name: 'A', role: 'captain' as const },
      { id: 2, team: 100, name: 'B', role: 'player' as const },
      { id: 3, team: 100, name: 'C', role: 'player' as const },
      { id: 4, team: 100, name: 'D', role: 'player' as const },
    ];
    let snap = applyOptimisticEvent(
      baseSnap,
      { type: 'ball', runs: 4 },
      rules,
      players,
    )!;
    snap = applyOptimisticEvent(
      snap,
      { type: 'retire', batter: 1, kind: 'retiredHurt' },
      rules,
      players,
    )!;
    expect(snap.state.innings![0].wickets).toBe(0);
    expect(snap.state.innings![0].striker).toBeNull();
    expect(snap.state.innings![0].bat['1'].retiredHurt).toBe(true);

    snap = applyOptimisticEvent(
      snap,
      { type: 'change', batter: 3 },
      rules,
      players,
    )!;
    snap = applyOptimisticEvent(
      snap,
      { type: 'ball', runs: 0, wicket: 'bowled' },
      rules,
      players,
    )!;
    // Bring player 1 back mid-innings
    snap = applyOptimisticEvent(
      snap,
      { type: 'change', batter: 1 },
      rules,
      players,
    )!;
    expect(snap.state.innings![0].striker).toBe(1);
    expect(snap.state.innings![0].bat['1'].retiredHurt).toBeUndefined();
    expect(snap.state.innings![0].bat['1'].runs).toBe(4);
    expect(snap.state.innings![0].bat['1'].balls).toBe(1);
  });

  it('supports retired out without bowler credit and handles endInnings when retired hurt declines', () => {
    const players = [
      { id: 1, team: 100, name: 'A', role: 'captain' as const },
      { id: 2, team: 100, name: 'B', role: 'player' as const },
      { id: 3, team: 100, name: 'C', role: 'player' as const },
      { id: 4, team: 100, name: 'D', role: 'player' as const },
    ];
    // Player 1 retires hurt (0 wkts), Player 3 & 4 enter, then 2 wickets fall (2 wkts down, 0 unused)
    let snap = applyOptimisticEvent(
      baseSnap,
      { type: 'retire', batter: 1, kind: 'retiredHurt' },
      rules,
      players,
    )!;
    snap = applyOptimisticEvent(
      snap,
      { type: 'change', batter: 3 },
      rules,
      players,
    )!;
    snap = applyOptimisticEvent(
      snap,
      { type: 'retire', batter: 3, kind: 'retiredOut' },
      rules,
      players,
    )!;
    expect(snap.state.innings![0].wickets).toBe(1);
    expect(snap.state.innings![0].bowl['20'].wickets).toBe(0);
    expect(snap.state.innings![0].bat['3'].out).toEqual({ kind: 'retiredOut' });
    // Retired out cannot return
    expect(
      applyOptimisticEvent(snap, { type: 'change', batter: 3 }, rules, players),
    ).toBeNull();

    snap = applyOptimisticEvent(
      snap,
      { type: 'change', batter: 4 },
      rules,
      players,
    )!;
    // Last pair before retired hurt: one more retiredOut leaves 0 unused & 1 retiredHurt
    snap = applyOptimisticEvent(
      snap,
      { type: 'retire', batter: 4, kind: 'retiredOut' },
      rules,
      players,
    )!;
    expect(snap.state.innings).toHaveLength(1);
    expect(snap.state.innings![0].wickets).toBe(2);

    // Decline return -> end innings & mark retiredAbsent
    const closed = applyOptimisticEvent(
      snap,
      { type: 'endInnings' },
      rules,
      players,
    )!;
    expect(closed.state.innings).toHaveLength(2);
    expect(closed.state.innings![0].closed).toBe(true);
    expect(closed.state.innings![0].allOut).toBe(true);
    expect(closed.state.innings![0].bat['1'].retiredAbsent).toBe(true);
    expect(closed.state.innings![0].bat['1'].out).toBeUndefined();
    // Original snapshot remains immutable under shallow active-innings clone
    expect(snap.state.innings![0].closed).toBeUndefined();
    expect(snap.state.innings![0].bat['1'].retiredHurt).toBe(true);
  });

  it('caps Super Over max wickets to size - 1 for 2-player squads and marks allOut correctly', () => {
    const twoPlayerRules = { overs: 1, size: 2 };
    const snap: MatchSnapshot = {
      ...baseSnap,
      state: {
        toss: { type: 'toss', winner: 100, choice: 'bat' },
        innings: [
          {
            ...baseSnap.state.innings![0],
            superOver: true,
            bat: {
              '1': { runs: 0, balls: 0, fours: 0, sixes: 0 },
              '2': { runs: 0, balls: 0, fours: 0, sixes: 0 },
            },
            bowl: { '20': { runs: 0, balls: 0, wickets: 0 } },
            recent: [],
          },
        ],
      },
    };
    const afterWicket = applyOptimisticEvent(
      snap,
      { type: 'ball', runs: 0, wicket: 'bowled' },
      twoPlayerRules,
    )!;
    expect(afterWicket.state.innings![0].closed).toBe(true);
    expect(afterWicket.state.innings![0].allOut).toBe(true);
    expect(afterWicket.state.innings).toHaveLength(2);
  });

  it('does not mark allOut on a winning chase even with a retired-hurt batter', () => {
    const chaseSnap: MatchSnapshot = {
      ...baseSnap,
      state: {
        toss: { type: 'toss', winner: 100, choice: 'bat' },
        innings: [
          {
            ...baseSnap.state.innings![0],
            closed: true,
            runs: 5,
            balls: 6,
          },
          {
            ...baseSnap.state.innings![0],
            team: 200,
            field: 100,
            target: 6,
            striker: 3,
            partner: 4,
            bowler: 1,
            bat: {
              '2': { runs: 0, balls: 0, fours: 0, sixes: 0, retiredHurt: true },
              '3': { runs: 0, balls: 0, fours: 0, sixes: 0 },
              '4': { runs: 0, balls: 0, fours: 0, sixes: 0 },
            },
            bowl: { '1': { runs: 0, balls: 0, wickets: 0 } },
            recent: [],
          },
        ],
      },
    };
    const won = applyOptimisticEvent(
      chaseSnap,
      { type: 'ball', runs: 6 },
      rules,
    )!;
    expect(won.status).toBe('finished');
    expect(won.state.winner).toBe(200);
    expect(won.state.innings![1].closed).toBe(true);
    expect(won.state.innings![1].allOut).toBeUndefined();
    // 1st innings untouched
    expect(won.state.innings![0]).toBe(chaseSnap.state.innings![0]);
  });
});
