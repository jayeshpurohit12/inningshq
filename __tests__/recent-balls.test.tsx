import {
  getOverNumber,
  groupRecentByOver,
} from '../src/components/viewer/recent-balls-strip';
import type { RecentDelivery } from '../src/types/api';

describe('RecentBallsStrip over-by-over grouping', () => {
  it('assigns wide/noBall on over boundary to the new over', () => {
    expect(getOverNumber({ total: 1, extra: 'wide', balls: 0 })).toBe(1);
    expect(getOverNumber({ total: 1, balls: 1 })).toBe(1);
    expect(getOverNumber({ total: 1, extra: 'wide', balls: 5 })).toBe(1);
    expect(getOverNumber({ total: 0, balls: 6 })).toBe(1);
    // Wide immediately after ball 6 belongs to Over 2
    expect(getOverNumber({ total: 1, extra: 'wide', balls: 6 })).toBe(2);
    expect(getOverNumber({ total: 4, batRuns: 4, balls: 7 })).toBe(2);
  });

  it('orders overs and balls from most recent to oldest with over totals', () => {
    const balls: RecentDelivery[] = [
      { total: 1, balls: 4 },
      { total: 0, wicket: 'bowled', balls: 5 },
      { total: 4, batRuns: 4, balls: 6, overCompleted: 1 },
      { total: 1, extra: 'wide', balls: 6 },
      { total: 6, batRuns: 6, balls: 7 },
    ];

    const groups = groupRecentByOver(balls);
    expect(groups).toHaveLength(2);

    // Most recent over first (Over 2)
    expect(groups[0].over).toBe(2);
    expect(groups[0].runs).toBe(7);
    expect(groups[0].wickets).toBe(0);
    // Most recent ball inside Over 2 first (6 then Wd)
    expect(groups[0].balls.map(b => b.total)).toEqual([6, 1]);

    // Older over second (Over 1)
    expect(groups[1].over).toBe(1);
    expect(groups[1].runs).toBe(5);
    expect(groups[1].wickets).toBe(1);
    // Most recent ball inside Over 1 first (4, W, 1)
    expect(groups[1].balls.map(b => b.balls)).toEqual([6, 5, 4]);
  });
});
