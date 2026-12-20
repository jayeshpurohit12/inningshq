import React from 'react';
import { Share } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../src/hooks/useTournamentQueries';
import routes from '../src/routes';
import MatchResultScreen from '../src/screens/viewer/match-result';

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useCupDetailsQuery: jest.fn(),
    useMatchSnapshotQuery: jest.fn(),
  };
});

jest.mock('react-native-tab-view', () => {
  const MockReact = require('react');
  const { View, Text, Pressable } = require('react-native');
  return {
    TabBar: ({ navigationState, onIndexChange }: any) =>
      MockReact.createElement(
        View,
        null,
        navigationState.routes.map((route: any, i: number) =>
          MockReact.createElement(
            Pressable,
            { key: route.key, onPress: () => onIndexChange(i) },
            MockReact.createElement(Text, null, route.title),
          ),
        ),
      ),
    TabView: ({ navigationState, renderScene, onIndexChange }: any) =>
      MockReact.createElement(
        View,
        null,
        MockReact.createElement(
          View,
          null,
          navigationState.routes.map((route: any, i: number) =>
            MockReact.createElement(
              Pressable,
              {
                key: route.key,
                accessibilityLabel: `result-tab-${route.key}`,
                onPress: () => onIndexChange(i),
              },
              MockReact.createElement(Text, null, route.title),
            ),
          ),
        ),
        renderScene({ route: navigationState.routes[navigationState.index] }),
      ),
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

describe('MatchResultScreen', () => {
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
        stage: 'final',
        a: 1,
        b: 2,
        time: null,
        venue: 'Mumbai',
        video: null,
        status: 'finished',
        revision: 12,
        state: {
          winner: 1,
          innings: [
            {
              team: 1,
              field: 2,
              target: 0,
              superOver: false,
              started: true,
              runs: 92,
              balls: 60,
              wickets: 3,
              extras: 4,
              freeHit: false,
              bat: {},
              bowl: {},
              recent: [],
            },
            {
              team: 2,
              field: 1,
              target: 93,
              superOver: false,
              started: true,
              runs: 88,
              balls: 60,
              wickets: 7,
              extras: 2,
              freeHit: false,
              bat: {},
              bowl: {},
              recent: [],
            },
          ],
        },
        awards: {
          mvp: {
            id: 7,
            name: 'Jayesh',
            runs: 48,
            balls: 26,
            wickets: 2,
            conceded: 16,
            fielding: 1,
            reason: 'MVP score 96 (48 runs, 2 wkts, 1 dismissal)',
          },
          batter: {
            id: 8,
            name: 'Rohan',
            runs: 41,
            balls: 28,
            wickets: 0,
            conceded: 0,
            fielding: 0,
            reason: '41 (28 balls)',
          },
          bowler: null,
          fielder: null,
        },
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: matchRefetch,
    } as any);
  });

  it('renders result hero, unclipped POTM card, tappable AwardCard, Scorecard tab, and Share', async () => {
    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: Share.sharedAction } as any);

    const navigation = { goBack: jest.fn(), navigate: jest.fn() } as any;
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <MatchResultScreen
          navigation={navigation}
          route={{ params: { matchId: 99, cupId: 10 } } as any}
        />,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('Harbour Tigers won by 4 runs');
    expect(texts).toContain('Jayesh');
    expect(texts).toContain('Harbour Tigers');
    expect(texts).toContain('96 MVP pts');
    expect(texts).toContain('48 (26)');
    expect(texts).toContain('2/16');
    expect(texts).toContain('1');
    expect(texts).toContain('MVP score 96 (48 runs, 2 wkts, 1 dismissal)');
    expect(texts).toContain('Best Batter');
    expect(texts).toContain('Rohan');
    expect(texts).toContain('Coast Kings');

    const potmBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'View Jayesh profile' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      potmBtn.props.onPress();
    });
    expect(navigation.navigate).toHaveBeenCalledWith(routes.PLAYER_PROFILE, {
      cupId: 10,
      playerId: 7,
    });

    const awardBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'View Rohan profile' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      awardBtn.props.onPress();
    });
    expect(navigation.navigate).toHaveBeenCalledWith(routes.PLAYER_PROFILE, {
      cupId: 10,
      playerId: 8,
    });

    const shareBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'Share match result' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      shareBtn.props.onPress();
    });
    expect(shareSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Harbour Tigers won by 4 runs'),
      }),
    );

    const scorecardTab = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'result-tab-scorecard' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      scorecardTab.props.onPress();
    });
    const scorecardTexts = getAllText(renderer);
    expect(scorecardTexts).toContain('Harbour Tigers won by 4 runs');

    shareSpy.mockRestore();
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('renders ErrorState and retries both queries on failure', async () => {
    mockedMatch.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Network unavailable'),
      refetch: matchRefetch,
    } as any);

    const navigation = { goBack: jest.fn(), navigate: jest.fn() } as any;
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <MatchResultScreen
          navigation={navigation}
          route={{ params: { matchId: 99, cupId: 10 } } as any}
        />,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('Could not load match result');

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
    expect(matchRefetch).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
