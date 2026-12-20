import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  useLiveMatchesQuery,
  useMatchesQuery,
  useMeQuery,
} from '../src/hooks/useTournamentQueries';
import MatchesScreen from '../src/screens/viewer/matches';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useMeQuery: jest.fn(),
    useLiveMatchesQuery: jest.fn(),
    useMatchesQuery: jest.fn(),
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
                accessibilityLabel: `tab-${route.key}`,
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

describe('Viewer MatchesScreen', () => {
  const navigate = jest.fn();
  const mockedNav = useNavigation as jest.MockedFunction<typeof useNavigation>;
  const mockedMe = useMeQuery as jest.MockedFunction<typeof useMeQuery>;
  const mockedLiveFeed = useLiveMatchesQuery as jest.MockedFunction<
    typeof useLiveMatchesQuery
  >;
  const mockedMatches = useMatchesQuery as jest.MockedFunction<
    typeof useMatchesQuery
  >;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedNav.mockReturnValue({ navigate } as any);
    mockedMe.mockReturnValue({
      data: {
        profile: { name: 'Aarav', avatar: null },
        roles: ['viewer'],
        created: [],
        memberships: [
          {
            id: 1,
            cup: 10,
            team: 100,
            name: 'Aarav',
            role: 'captain',
            teamName: 'Harbour Tigers',
            cupName: 'Marina Cup',
          },
        ],
      },
    } as any);

    const liveItem = {
      id: 55,
      cup: 10,
      cupName: 'Marina Cup',
      teamAName: 'Harbour Tigers',
      teamBName: 'Coast Kings',
      stage: 'league' as const,
      a: 100,
      b: 200,
      time: null,
      venue: 'Marine Lines',
      video: null,
      status: 'live' as const,
      revision: 3,
      state: {
        innings: [
          {
            team: 200,
            field: 100,
            target: 0,
            superOver: false,
            started: true,
            runs: 44,
            balls: 24,
            wickets: 2,
            extras: 1,
            freeHit: false,
            bat: {},
            bowl: {},
            recent: [],
          },
        ],
      },
    };

    mockedLiveFeed.mockReturnValue({
      data: [liveItem],
      isLoading: false,
      isRefetching: false,
      isError: false,
      refetch: jest.fn(),
    } as any);

    mockedMatches.mockImplementation((status?: string) => {
      if (status === 'live') {
        return {
          data: [{ ...liveItem, state: undefined }],
          isLoading: false,
          isRefetching: false,
          isError: false,
          refetch: jest.fn(),
        } as any;
      }
      if (status === 'finished') {
        return {
          data: [
            {
              id: 77,
              cup: 20,
              cupName: 'City Cup',
              teamAName: 'Royals',
              teamBName: 'Strikers',
              stage: 'final' as const,
              a: 300,
              b: 400,
              time: null,
              venue: 'Oval',
              video: null,
              status: 'finished' as const,
              revision: 9,
            },
          ],
          isLoading: false,
          isRefetching: false,
          isError: false,
          refetch: jest.fn(),
        } as any;
      }
      return {
        data: [],
        isLoading: false,
        isRefetching: false,
        isError: false,
        refetch: jest.fn(),
      } as any;
    });
  });

  it('merges live WebSocket scores, marks YOUR TEAM, filters by cup, and navigates safely', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <MatchesScreen />
        </QueryClientProvider>,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('YOUR TEAM');
    expect(texts).toContain('44/2 (4.0)');
    expect(texts).toContain('1 Live');

    // Open live match
    const liveCard = renderer.root.find(
      node =>
        node.props.accessibilityLabel ===
          'Watch live Harbour Tigers vs Coast Kings' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      liveCard.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('WatchLive', {
      matchId: 55,
      cupId: 10,
    });

    // Switch to Results tab and open MatchResult
    const resultsTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'tab-finished' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      resultsTab.props.onPress();
    });

    const resultCard = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'View results Royals vs Strikers' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      resultCard.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('MatchResult', {
      matchId: 77,
      cupId: 20,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
