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
});
