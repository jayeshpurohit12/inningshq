import React from 'react';
import { Share } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { useCupDetailsQuery } from '../src/hooks/useTournamentQueries';
import routes from '../src/routes';
import TournamentCompleteScreen from '../src/screens/viewer/tournament-complete';

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useCupDetailsQuery: jest.fn(),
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

describe('TournamentCompleteScreen', () => {
  const mockedCup = useCupDetailsQuery as jest.MockedFunction<
    typeof useCupDetailsQuery
  >;
  const cupRefetch = jest.fn().mockResolvedValue({});

  beforeEach(() => {
    jest.clearAllMocks();
    mockedCup.mockReturnValue({
      data: {
        id: 10,
        name: 'Marina Cup',
        venue: 'Mumbai',
        logo: null,
        size: 11,
        overs: 10,
        format: 'top4',
        status: 'published',
        champion: 1,
        ballType: 'tennis',
        pointsPerWin: 2,
        teams: [
          { id: 1, cup: 10, name: 'Harbour Tigers', icon: '' },
          { id: 2, cup: 10, name: 'Coast Kings', icon: '' },
        ],
        players: [
          { id: 7, team: 1, name: 'Jayesh', role: 'captain' },
          { id: 8, team: 2, name: 'Rohan', role: 'player' },
        ],
        standings: [],
        fixtures: [],
        awards: {
          mvp: {
            id: 7,
            name: 'Jayesh',
            runs: 120,
            balls: 72,
            wickets: 5,
            conceded: 44,
            fielding: 2,
            reason: 'MVP score 236',
          },
          batter: {
            id: 8,
            name: 'Rohan',
            runs: 98,
            balls: 64,
            wickets: 0,
            conceded: 0,
            fielding: 0,
            reason: '98 runs in 3 matches',
          },
          bowler: null,
          fielder: null,
        },
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: cupRefetch,
    } as any);
  });

  it('renders reused MvpCard, AwardsList, player navigation, and Share without emojis', async () => {
    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: Share.sharedAction } as any);
    const navigation = { goBack: jest.fn(), navigate: jest.fn() } as any;
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <TournamentCompleteScreen
          navigation={navigation}
          route={{ params: { cupId: 10 } } as any}
        />,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('Harbour Tigers');
    expect(texts).toContain('CHAMPIONS');
    expect(texts).toContain('Player of the Tournament');
    expect(texts).toContain('236 MVP pts');
    expect(texts).toContain('Tournament Awards');
    expect(texts).toContain('Best Batter');
    expect(texts).toContain('Coast Kings');

    const mvpBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'View Jayesh profile' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      mvpBtn.props.onPress();
    });
    expect(navigation.navigate).toHaveBeenCalledWith(routes.PLAYER_PROFILE, {
      cupId: 10,
      playerId: 7,
    });

    const shareBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'Share tournament results' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      shareBtn.props.onPress();
    });
    expect(shareSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message:
          'Harbour Tigers won Marina Cup!\nPlayer of the Tournament: Jayesh (MVP score 236)',
      }),
    );

    shareSpy.mockRestore();
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('renders ErrorState and retries query on failure', async () => {
    mockedCup.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Network error'),
      refetch: cupRefetch,
    } as any);

    const navigation = { goBack: jest.fn(), navigate: jest.fn() } as any;
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <TournamentCompleteScreen
          navigation={navigation}
          route={{ params: { cupId: 10 } } as any}
        />,
      );
    });

    expect(getAllText(renderer)).toContain('Could not load tournament results');

    const retryBtn = renderer.root.find(
      n =>
        typeof n.props.onPress === 'function' &&
        n
          .findAll(c => String(c.type) === 'Text')
          .some(c => {
            const val = Array.isArray(c.props.children)
              ? c.props.children.join('')
              : String(c.props.children ?? '');
            return val === 'Try Again' || val === 'Retry';
          }),
    );
    await ReactTestRenderer.act(async () => {
      retryBtn.props.onPress();
    });
    expect(cupRefetch).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
