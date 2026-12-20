import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { usePlayerProfileQuery } from '../src/hooks/useTournamentQueries';
import routes from '../src/routes';
import PlayerProfileScreen from '../src/screens/viewer/player-profile';

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    usePlayerProfileQuery: jest.fn(),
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

describe('PlayerProfileScreen', () => {
  const mockedQuery = usePlayerProfileQuery as jest.MockedFunction<
    typeof usePlayerProfileQuery
  >;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders full batting, bowling, fielding, MVP breakdown, and navigates from recent form', async () => {
    mockedQuery.mockReturnValue({
      data: {
        id: 101,
        team: 1,
        teamName: 'Harbour Tigers',
        teamIcon: '',
        name: 'Aarav Shah',
        gender: 'male',
        role: 'captain',
        cupId: 10,
        cupName: 'Marina Cup',
        stats: {
          id: 101,
          name: 'Aarav Shah',
          matches: 4,
          batting: {
            runs: 148,
            balls: 82,
            fours: 14,
            sixes: 7,
            outs: 2,
            highest: 62,
            strikeRate: 180.5,
          },
          bowling: {
            balls: 48,
            overs: '8.0',
            runs: 52,
            wickets: 5,
            economy: 6.5,
          },
          fielding: { dismissals: 3 },
          mvp: 272,
        },
        details: {
          batting: {
            innings: 4,
            notOuts: 2,
            average: 74,
            fifties: 1,
            hundreds: 0,
            ducks: 0,
            highestNotOut: true,
            boundaryRunsPct: 66.2,
          },
          bowling: {
            innings: 4,
            average: 10.4,
            strikeRate: 9.6,
            bestWickets: 3,
            bestRuns: 18,
            threeWickets: 1,
          },
          fielding: {
            catches: 2,
            runOuts: 1,
            stumpings: 0,
          },
        },
        recentMatches: [
          {
            matchId: 88,
            stage: 'semi',
            opponentId: 2,
            opponentName: 'Coast Kings',
            opponentIcon: '',
            result: 'W',
            time: '2026-12-18T10:30:00.000Z',
            bat: { runs: 62, balls: 30, notOut: true },
            bowl: { wickets: 3, runs: 18, overs: '2.0' },
            fielding: 1,
            mvpPoints: 130,
          },
        ],
      },
      isLoading: false,
      isError: false,
      isRefetching: false,
      error: null,
      refetch: jest.fn(),
    } as any);

    const navigation = { goBack: jest.fn(), navigate: jest.fn() } as any;
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <PlayerProfileScreen
          navigation={navigation}
          route={{ params: { cupId: 10, playerId: 101 } } as any}
        />,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('Aarav Shah');
    expect(texts).toContain('Harbour Tigers');
    expect(texts).toContain('62*');
    expect(texts).toContain('74');
    expect(texts).toContain('66.2%');
    expect(texts).toContain('50s · 1');
    expect(texts).toContain('3/18');
    expect(texts).toContain('10.4');
    expect(texts).toContain('9.6');
    expect(texts).toContain('Bat · 148');
    expect(texts).toContain('Bowl · 100');
    expect(texts).toContain('Field · 24');
    expect(texts).toContain('vs Coast Kings');

    const matchBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'Open match vs Coast Kings' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      matchBtn.props.onPress();
    });

    expect(navigation.navigate).toHaveBeenCalledWith(routes.MATCH_RESULT, {
      matchId: 88,
      cupId: 10,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('shows error state and retries when loading fails', async () => {
    const refetch = jest.fn();
    mockedQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      isRefetching: false,
      error: new Error('Network unavailable'),
      refetch,
    } as any);

    const navigation = { goBack: jest.fn(), navigate: jest.fn() } as any;
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <PlayerProfileScreen
          navigation={navigation}
          route={{ params: { cupId: 10, playerId: 999 } } as any}
        />,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('Could not load player');

    const retry = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'Try Again' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      retry.props.onPress();
    });
    expect(refetch).toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
