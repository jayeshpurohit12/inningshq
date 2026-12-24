import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../src/hooks/useTournamentQueries';
import OpeningPlayersScreen from '../src/screens/creator/opening-players';
import SuperOverScreen from '../src/screens/viewer/super-over';

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useCupDetailsQuery: jest.fn(),
    useMatchSnapshotQuery: jest.fn(),
  };
});

function getAllText(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(n =>
      Array.isArray(n.props.children)
        ? n.props.children.join('')
        : String(n.props.children ?? ''),
    );
}

describe('SuperOverScreen & OpeningPlayersScreen', () => {
  const mockedCup = useCupDetailsQuery as jest.MockedFunction<
    typeof useCupDetailsQuery
  >;
  const mockedMatch = useMatchSnapshotQuery as jest.MockedFunction<
    typeof useMatchSnapshotQuery
  >;
  const cupRefetch = jest.fn().mockResolvedValue({});
  const matchRefetch = jest.fn().mockResolvedValue({});

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('SuperOverScreen filters repeat Super Over batters & bowlers and shows accurate wicket cap', async () => {
    mockedCup.mockReturnValue({
      data: {
        id: 10,
        name: 'Mini Cup',
        venue: 'Ground A',
        logo: null,
        size: 3,
        overs: 2,
        format: 'custom',
        status: 'published',
        ballType: 'tennis',
        pointsPerWin: 2,
        teams: [
          { id: 1, cup: 10, name: 'Alpha', icon: '' },
          { id: 2, cup: 10, name: 'Beta', icon: '' },
        ],
        players: [
          { id: 11, team: 1, name: 'A1 Out', role: 'captain' },
          { id: 12, team: 1, name: 'A2 Ok', role: 'vice' },
          { id: 13, team: 1, name: 'A3 Ok', role: 'player' },
          { id: 21, team: 2, name: 'B1 Bowled', role: 'captain' },
          { id: 22, team: 2, name: 'B2 Fresh', role: 'vice' },
          { id: 23, team: 2, name: 'B3 Fresh', role: 'player' },
        ],
        standings: [],
        fixtures: [],
        awards: null,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: cupRefetch,
    } as any);

    mockedMatch.mockReturnValue({
      data: {
        id: 99,
        cup: 10,
        stage: 'league',
        a: 1,
        b: 2,
        time: null,
        venue: 'Ground A',
        video: null,
        status: 'live',
        revision: 20,
        state: {
          innings: [
            {
              team: 1,
              field: 2,
              target: 0,
              superOver: false,
              started: true,
              closed: true,
              runs: 10,
              balls: 12,
              wickets: 0,
              extras: 0,
              freeHit: false,
              bat: {},
              bowl: {},
              recent: [],
            },
            {
              team: 2,
              field: 1,
              target: 11,
              superOver: false,
              started: true,
              closed: true,
              runs: 10,
              balls: 12,
              wickets: 0,
              extras: 0,
              freeHit: false,
              bat: {},
              bowl: {},
              recent: [],
            },
            {
              team: 1,
              field: 2,
              target: 0,
              superOver: true,
              started: true,
              closed: true,
              runs: 5,
              balls: 6,
              wickets: 1,
              extras: 0,
              freeHit: false,
              bat: {
                '11': {
                  runs: 0,
                  balls: 1,
                  fours: 0,
                  sixes: 0,
                  out: { kind: 'bowled', bowler: 21 },
                },
              },
              bowl: { '21': { runs: 5, balls: 6, wickets: 1 } },
              recent: [],
            },
            {
              team: 1,
              field: 2,
              target: 0,
              superOver: true,
              started: false,
              runs: 0,
              balls: 0,
              wickets: 0,
              extras: 0,
              freeHit: false,
              bat: {},
              bowl: {},
              recent: [],
            },
          ],
        },
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: matchRefetch,
    } as any);

    const client = new QueryClient();
    const navigation = { goBack: jest.fn(), replace: jest.fn() } as any;
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <SuperOverScreen
            navigation={navigation}
            route={{ params: { matchId: 99, cupId: 10 } } as any}
          />
        </QueryClientProvider>,
      );
    });

    const texts = getAllText(renderer);
    // Out batter A1 Out and previous bowler B1 Bowled are filtered out automatically
    expect(texts).not.toContain('A1 Out');
    expect(texts).not.toContain('B1 Bowled');
    expect(texts).toContain('A2 Ok');
    expect(texts).toContain('A3 Ok');
    expect(texts).toContain('B2 Fresh');
    expect(texts.join(' ')).toContain('6 balls or 2 wickets');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('OpeningPlayersScreen renders ErrorState and retries both queries on failure', async () => {
    mockedCup.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Offline'),
      refetch: cupRefetch,
    } as any);
    mockedMatch.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
      error: null,
      refetch: matchRefetch,
    } as any);

    const client = new QueryClient();
    const navigation = { goBack: jest.fn(), replace: jest.fn() } as any;
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <OpeningPlayersScreen
            navigation={navigation}
            route={{ params: { matchId: 99, cupId: 10 } } as any}
          />
        </QueryClientProvider>,
      );
    });

    expect(getAllText(renderer)).toContain('Could not load opening players');
    const retryBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'Try Again' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      retryBtn.props.onPress();
    });
    expect(cupRefetch).toHaveBeenCalledTimes(1);
    expect(matchRefetch).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
