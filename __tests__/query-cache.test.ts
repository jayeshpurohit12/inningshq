import { QueryClient } from '@tanstack/react-query';
import { QueryKeys } from '../src/hooks/useTournamentQueries';
import type {
  Cup,
  CupDetails,
  MatchListItem,
  MatchSnapshot,
  MeResponse,
} from '../src/types/api';
import {
  addCreatedCupToMe,
  patchCupMetaInCaches,
  patchPlayerInCupCache,
  patchTeamInCaches,
  removeMatchFromCaches,
  removeTeamFromCupCache,
  transitionMatchToFinished,
  transitionMatchToLive,
  upsertFixtureInCaches,
} from '../src/utils/queryCache';

function makeCup(overrides: Partial<Cup> = {}): Cup {
  return {
    id: 1,
    name: 'Marina Cup',
    venue: 'Mumbai',
    logo: null,
    overs: 10,
    size: 11,
    format: 'top4',
    status: 'draft',
    ballType: 'tennis',
    pointsPerWin: 2,
    ...overrides,
  };
}

function makeCupDetails(overrides: Partial<CupDetails> = {}): CupDetails {
  return {
    ...makeCup(),
    teams: [
      { id: 10, cup: 1, name: 'Harbour Tigers', icon: 'tig' },
      { id: 20, cup: 1, name: 'Coast Kings', icon: 'ck' },
    ],
    players: [
      { id: 101, team: 10, name: 'Aarav', role: 'captain' },
      { id: 201, team: 20, name: 'Kabir', role: 'captain' },
    ],
    standings: [],
    fixtures: [
      {
        id: 50,
        cup: 1,
        stage: 'league',
        bracketLabel: 'League',
        a: 10,
        b: 20,
        time: '2026-12-20T12:00:00.000Z',
        venue: 'Mumbai',
        video: null,
        status: 'scheduled',
        revision: 1,
      },
    ],
    awards: null,
    ...overrides,
  };
}

function makeMatchItem(overrides: Partial<MatchListItem> = {}): MatchListItem {
  return {
    id: 50,
    cup: 1,
    cupName: 'Marina Cup',
    teamAName: 'Harbour Tigers',
    teamBName: 'Coast Kings',
    stage: 'league',
    a: 10,
    b: 20,
    time: '2026-12-20T12:00:00.000Z',
    venue: 'Mumbai',
    video: null,
    status: 'scheduled',
    revision: 1,
    ...overrides,
  };
}

function makeSnapshot(overrides: Partial<MatchSnapshot> = {}): MatchSnapshot {
  return {
    id: 50,
    cup: 1,
    stage: 'league',
    a: 10,
    b: 20,
    time: '2026-12-20T12:00:00.000Z',
    venue: 'Mumbai',
    video: null,
    status: 'live',
    revision: 3,
    state: { innings: [] },
    ...overrides,
  };
}

describe('queryCache setQueryData helpers', () => {
  let qc: QueryClient;

  beforeEach(() => {
    qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  });

  it('safely handles empty/undefined caches without crashing or inventing partial data', () => {
    expect(() =>
      patchCupMetaInCaches(qc, makeCup({ status: 'published' })),
    ).not.toThrow();
    expect(() =>
      addCreatedCupToMe(qc, {
        id: 1,
        name: 'X',
        status: 'draft',
        format: 'top4',
        logo: null,
      }),
    ).not.toThrow();
    expect(() => removeMatchFromCaches(qc, 1, 50)).not.toThrow();
    expect(() => removeTeamFromCupCache(qc, 1, 10)).not.toThrow();
    expect(() =>
      patchPlayerInCupCache(qc, 1, {
        id: 101,
        team: 10,
        name: 'A',
        role: 'player',
      }),
    ).not.toThrow();
    expect(transitionMatchToLive(qc, makeSnapshot())).toBe(false);
    expect(qc.getQueryData(QueryKeys.cup(1))).toBeUndefined();
    expect(qc.getQueryData(QueryKeys.me)).toBeUndefined();
  });

  it('patches cup metadata across cup details, public cups list (adds when published), and me.created', () => {
    qc.setQueryData<CupDetails>(QueryKeys.cup(1), makeCupDetails());
    qc.setQueryData<Cup[]>(QueryKeys.cups, []);
    qc.setQueryData<MeResponse>(QueryKeys.me, {
      profile: { name: 'Creator', avatar: null },
      created: [
        {
          id: 1,
          name: 'Marina Cup',
          status: 'draft',
          format: 'top4',
          logo: null,
        },
      ],
      memberships: [],
    });

    patchCupMetaInCaches(
      qc,
      makeCup({ status: 'published', format: 'top3', name: 'Marina T10' }),
    );

    expect(qc.getQueryData<CupDetails>(QueryKeys.cup(1))?.status).toBe(
      'published',
    );
    expect(qc.getQueryData<CupDetails>(QueryKeys.cup(1))?.format).toBe('top3');
    expect(qc.getQueryData<Cup[]>(QueryKeys.cups)?.map(c => c.id)).toEqual([1]);
    expect(qc.getQueryData<MeResponse>(QueryKeys.me)?.created[0]).toMatchObject(
      {
        id: 1,
        name: 'Marina T10',
        status: 'published',
        format: 'top3',
      },
    );

    // Deduplicates on repeated patch
    patchCupMetaInCaches(
      qc,
      makeCup({ status: 'published', format: 'top3', name: 'Marina T10' }),
    );
    expect(qc.getQueryData<Cup[]>(QueryKeys.cups)).toHaveLength(1);
    expect(qc.getQueryData<MeResponse>(QueryKeys.me)?.created).toHaveLength(1);
  });

  it('adds newly created cup to me.created without duplicating existing IDs', () => {
    qc.setQueryData<MeResponse>(QueryKeys.me, {
      profile: { name: 'C', avatar: null },
      created: [
        {
          id: 2,
          name: 'Existing',
          status: 'published',
          format: 'top4',
          logo: null,
        },
      ],
      memberships: [],
    });

    addCreatedCupToMe(qc, {
      id: 3,
      name: 'New Cup',
      status: 'draft',
      format: 'top4',
      logo: null,
    });
    addCreatedCupToMe(qc, {
      id: 3,
      name: 'New Cup v2',
      status: 'draft',
      format: 'top4',
      logo: null,
    });

    const created = qc.getQueryData<MeResponse>(QueryKeys.me)?.created ?? [];
    expect(created.map(c => c.id)).toEqual([3, 2]);
    expect(created[0].name).toBe('New Cup v2');
  });

  it('upserts scheduled fixtures sorted by time and ignores stale revisions', () => {
    qc.setQueryData<CupDetails>(QueryKeys.cup(1), makeCupDetails());
    qc.setQueryData<MatchListItem[]>(QueryKeys.matches('upcoming'), [
      makeMatchItem({ id: 50, time: '2026-12-21T12:00:00.000Z' }),
    ]);
    qc.setQueryData<MatchListItem[]>(QueryKeys.matches('upcoming', 2), []);

    upsertFixtureInCaches(qc, 1, {
      id: 51,
      cup: 1,
      stage: 'league',
      bracketLabel: 'League',
      a: 10,
      b: 20,
      time: '2026-12-20T09:00:00.000Z',
      venue: 'Oval',
      video: null,
      status: 'scheduled',
      revision: 0,
    });

    // Earlier fixture moves to index 0, other cup cache untouched
    expect(
      qc
        .getQueryData<MatchListItem[]>(QueryKeys.matches('upcoming'))
        ?.map(m => m.id),
    ).toEqual([51, 50]);
    expect(
      qc.getQueryData<MatchListItem[]>(QueryKeys.matches('upcoming', 2)),
    ).toEqual([]);
    expect(
      qc.getQueryData<CupDetails>(QueryKeys.cup(1))?.fixtures,
    ).toHaveLength(2);

    // Stale revision does NOT overwrite newer status/revision
    upsertFixtureInCaches(qc, 1, {
      id: 50,
      cup: 1,
      stage: 'league',
      bracketLabel: 'League',
      a: 10,
      b: 20,
      time: '2026-12-21T12:00:00.000Z',
      venue: 'OLD VENUE',
      video: null,
      status: 'scheduled',
      revision: 0,
    });
    expect(
      qc
        .getQueryData<CupDetails>(QueryKeys.cup(1))
        ?.fixtures.find(f => f.id === 50)?.venue,
    ).toBe('Mumbai');
  });

  it('removes deleted team + its players and deleted match across all caches', () => {
    qc.setQueryData<CupDetails>(QueryKeys.cup(1), makeCupDetails());
    qc.setQueryData<MatchListItem[]>(QueryKeys.liveMatches, [
      makeMatchItem({ id: 50, status: 'live' }),
    ]);
    qc.setQueryData<MatchListItem[]>(QueryKeys.matches('upcoming'), [
      makeMatchItem({ id: 50 }),
    ]);
    qc.setQueryData<MatchSnapshot>(QueryKeys.match(50), makeSnapshot());

    removeMatchFromCaches(qc, 1, 50);
    expect(qc.getQueryData<CupDetails>(QueryKeys.cup(1))?.fixtures).toEqual([]);
    expect(qc.getQueryData<MatchListItem[]>(QueryKeys.liveMatches)).toEqual([]);
    expect(
      qc.getQueryData<MatchListItem[]>(QueryKeys.matches('upcoming')),
    ).toEqual([]);
    expect(qc.getQueryData(QueryKeys.match(50))).toBeUndefined();

    removeTeamFromCupCache(qc, 1, 10);
    const cup = qc.getQueryData<CupDetails>(QueryKeys.cup(1));
    expect(cup?.teams.map(t => t.id)).toEqual([20]);
    expect(cup?.players.map(p => p.id)).toEqual([201]);
  });

  it('renames team across CupDetails and match lists and updates player in-place', () => {
    qc.setQueryData<CupDetails>(QueryKeys.cup(1), makeCupDetails());
    qc.setQueryData<MatchListItem[]>(QueryKeys.liveMatches, [
      makeMatchItem({ id: 50, status: 'live' }),
    ]);
    qc.setQueryData<MatchListItem[]>(QueryKeys.matches('upcoming'), [
      makeMatchItem({ id: 50 }),
    ]);

    patchTeamInCaches(qc, 1, {
      id: 10,
      cup: 1,
      name: 'Mumbai Tigers',
      icon: 'new',
    });
    expect(qc.getQueryData<CupDetails>(QueryKeys.cup(1))?.teams[0].name).toBe(
      'Mumbai Tigers',
    );
    expect(
      qc.getQueryData<MatchListItem[]>(QueryKeys.liveMatches)?.[0].teamAName,
    ).toBe('Mumbai Tigers');
    expect(
      qc.getQueryData<MatchListItem[]>(QueryKeys.matches('upcoming'))?.[0]
        .teamAName,
    ).toBe('Mumbai Tigers');

    patchPlayerInCupCache(qc, 1, {
      id: 101,
      team: 10,
      name: 'Aarav S.',
      role: 'captain',
    });
    expect(qc.getQueryData<CupDetails>(QueryKeys.cup(1))?.players[0].name).toBe(
      'Aarav S.',
    );
  });

  it('transitions match upcoming -> live -> finished across caches cleanly without duplicates', () => {
    qc.setQueryData<CupDetails>(QueryKeys.cup(1), makeCupDetails());
    qc.setQueryData<MatchListItem[]>(QueryKeys.liveMatches, []);
    qc.setQueryData<MatchListItem[]>(QueryKeys.matches('upcoming'), [
      makeMatchItem({ id: 50 }),
    ]);
    qc.setQueryData<MatchListItem[]>(QueryKeys.matches('live'), []);
    qc.setQueryData<MatchListItem[]>(QueryKeys.matches('finished'), []);

    const satisfied = transitionMatchToLive(
      qc,
      makeSnapshot({ status: 'live', revision: 4 }),
    );
    expect(satisfied).toBe(true);
    expect(
      qc.getQueryData<MatchListItem[]>(QueryKeys.matches('upcoming')),
    ).toEqual([]);
    expect(
      qc.getQueryData<MatchListItem[]>(QueryKeys.liveMatches)?.[0],
    ).toMatchObject({
      id: 50,
      teamAName: 'Harbour Tigers',
      status: 'live',
      revision: 4,
    });
    expect(
      qc
        .getQueryData<MatchListItem[]>(QueryKeys.matches('live'))
        ?.map(m => m.id),
    ).toEqual([50]);
    expect(
      qc.getQueryData<CupDetails>(QueryKeys.cup(1))?.fixtures[0].status,
    ).toBe('live');

    transitionMatchToFinished(
      qc,
      makeSnapshot({
        status: 'finished',
        revision: 20,
        state: { innings: [], winner: 10 },
      }),
    );
    expect(qc.getQueryData<MatchListItem[]>(QueryKeys.liveMatches)).toEqual([]);
    expect(qc.getQueryData<MatchListItem[]>(QueryKeys.matches('live'))).toEqual(
      [],
    );
    expect(
      qc
        .getQueryData<MatchListItem[]>(QueryKeys.matches('finished'))
        ?.map(m => m.id),
    ).toEqual([50]);
    expect(
      qc.getQueryData<CupDetails>(QueryKeys.cup(1))?.fixtures[0],
    ).toMatchObject({
      status: 'finished',
      revision: 20,
      winner: 10,
    });

    // Repeated finished transition must not duplicate rows
    transitionMatchToFinished(
      qc,
      makeSnapshot({
        status: 'finished',
        revision: 21,
        state: { innings: [], winner: 10 },
      }),
    );
    expect(
      qc.getQueryData<MatchListItem[]>(QueryKeys.matches('finished')),
    ).toHaveLength(1);
  });
});
