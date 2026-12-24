import { QueryClient } from '@tanstack/react-query';
import {
  applyGlobalMatchUpdate,
  setMatchOptimistic,
} from '../src/hooks/useGlobalLiveFeed';
import { QueryKeys } from '../src/hooks/useTournamentQueries';
import type { MatchListItem, MatchSnapshot } from '../src/types/api';

const baseLiveItem: MatchListItem = {
  id: 50,
  cup: 10,
  cupName: 'Marina Cup',
  teamAName: 'Harbour Tigers',
  teamBName: 'Coast Kings',
  stage: 'league',
  a: 1,
  b: 2,
  time: null,
  venue: 'Ground A',
  video: null,
  status: 'live',
  revision: 2,
  state: {
    innings: [
      {
        team: 1,
        field: 2,
        target: 0,
        superOver: false,
        started: true,
        runs: 10,
        balls: 4,
        wickets: 0,
        extras: 0,
        freeHit: false,
        bat: {},
        bowl: {},
        recent: [],
      },
    ],
  },
};

const makeSnap = (
  revision: number,
  runs: number,
  status: 'live' | 'finished' = 'live',
): MatchSnapshot => ({
  id: 50,
  cup: 10,
  stage: 'league',
  a: 1,
  b: 2,
  time: null,
  venue: 'Ground A',
  video: null,
  status,
  revision,
  state: {
    innings: [
      {
        ...baseLiveItem.state!.innings![0],
        runs,
      },
    ],
  },
});

describe('applyGlobalMatchUpdate', () => {
  afterEach(() => {
    setMatchOptimistic(50, false);
  });

  it('patches match snapshot and liveMatches in place without overwriting newer optimistic state', () => {
    const client = new QueryClient();
    client.setQueryData(QueryKeys.liveMatches, [baseLiveItem]);
    client.setQueryData(QueryKeys.match(50), makeSnap(2, 10));

    // Normal incoming socket update patches both caches
    applyGlobalMatchUpdate(client, makeSnap(3, 16));
    expect(
      client.getQueryData<MatchSnapshot>(QueryKeys.match(50))?.revision,
    ).toBe(3);
    expect(
      client.getQueryData<MatchListItem[]>(QueryKeys.liveMatches)?.[0].state
        ?.innings?.[0].runs,
    ).toBe(16);

    // Stale frame ignored
    applyGlobalMatchUpdate(client, makeSnap(2, 10));
    expect(
      client.getQueryData<MatchSnapshot>(QueryKeys.match(50))?.revision,
    ).toBe(3);

    // While optimistic scoring owns match 50, single-match cache is protected
    setMatchOptimistic(50, true);
    applyGlobalMatchUpdate(client, makeSnap(4, 22));
    expect(
      client.getQueryData<MatchSnapshot>(QueryKeys.match(50))?.revision,
    ).toBe(3);
    // Home/dashboard liveMatches still advances immediately
    expect(
      client.getQueryData<MatchListItem[]>(QueryKeys.liveMatches)?.[0].revision,
    ).toBe(4);
  });

  it('removes match from liveMatches immediately when finished', () => {
    const client = new QueryClient();
    const invalidate = jest.spyOn(client, 'invalidateQueries');
    client.setQueryData(QueryKeys.liveMatches, [baseLiveItem]);

    applyGlobalMatchUpdate(client, makeSnap(5, 80, 'finished'));
    expect(client.getQueryData<MatchListItem[]>(QueryKeys.liveMatches)).toEqual(
      [],
    );
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QueryKeys.cup(10) });
    expect(invalidate).toHaveBeenCalledTimes(2);

    // Repeated finished frame should NOT re-invalidate cup / cupStats
    invalidate.mockClear();
    applyGlobalMatchUpdate(client, makeSnap(6, 80, 'finished'));
    expect(invalidate).not.toHaveBeenCalled();
  });
});
