import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../src/context/AuthContext';
import {
  useCupDetailsQuery,
  useCupsQuery,
  useMeQuery,
} from '../src/hooks/useTournamentQueries';
import StandingsScreen from '../src/screens/viewer/standings';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('../src/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useMeQuery: jest.fn(),
    useCupsQuery: jest.fn(),
    useCupDetailsQuery: jest.fn(),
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
                accessibilityLabel: `standings-tab-${route.key}`,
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

describe('Viewer StandingsScreen', () => {
  const navigate = jest.fn();
  const mockedNav = useNavigation as jest.MockedFunction<typeof useNavigation>;
  const mockedAuth = useAuth as jest.MockedFunction<typeof useAuth>;
  const mockedMe = useMeQuery as jest.MockedFunction<typeof useMeQuery>;
  const mockedCups = useCupsQuery as jest.MockedFunction<typeof useCupsQuery>;
  const mockedCup = useCupDetailsQuery as jest.MockedFunction<
    typeof useCupDetailsQuery
  >;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedNav.mockReturnValue({ navigate, goBack: jest.fn() } as any);
    mockedAuth.mockReturnValue({ mode: 'viewer', canUseCreator: false } as any);
    mockedMe.mockReturnValue({
      data: {
        profile: { name: 'Aarav', avatar: null },
        roles: ['viewer'],
        created: [],
        memberships: [
          {
            id: 1,
            cup: 10,
            team: 1,
            name: 'Aarav',
            role: 'captain',
            teamName: 'Harbour Tigers',
            cupName: 'Marina Cup',
          },
        ],
      },
    } as any);
    mockedCups.mockReturnValue({
      data: [
        {
          id: 10,
          name: 'Marina Cup',
          venue: 'Marine Lines',
          logo: null,
          size: 4,
          overs: 10,
          format: 'top3',
          status: 'published',
          ballType: 'tennis',
          pointsPerWin: 2,
        },
      ],
      isLoading: false,
      refetch: jest.fn(),
    } as any);
    mockedCup.mockReturnValue({
      data: {
        id: 10,
        name: 'Marina Cup',
        venue: 'Marine Lines',
        logo: null,
        size: 4,
        overs: 10,
        format: 'top3',
        status: 'published',
        ballType: 'tennis',
        pointsPerWin: 2,
        teams: [
          { id: 1, cup: 10, icon: '', name: 'Harbour Tigers' },
          { id: 2, cup: 10, icon: '', name: 'Coast Kings' },
        ],
        players: [],
        standings: [
          {
            id: 1,
            name: 'Harbour Tigers',
            played: 2,
            won: 2,
            lost: 0,
            points: 4,
            forRuns: 140,
            against: 100,
            faced: 12,
            bowled: 12,
            nrr: 1.8,
            qualification: 'clinched_final',
          },
          {
            id: 2,
            name: 'Coast Kings',
            played: 2,
            won: 1,
            lost: 1,
            points: 2,
            forRuns: 120,
            against: 125,
            faced: 12,
            bowled: 12,
            nrr: -0.25,
            qualification: 'qualified',
          },
        ],
        fixtures: [
          {
            id: 88,
            cup: 10,
            stage: 'league',
            bracketLabel: 'League',
            a: 1,
            b: 2,
            time: null,
            venue: 'Marine Lines',
            video: null,
            status: 'live',
            revision: 3,
          },
        ],
        awards: null,
      },
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);
  });

  it('works directly in tab mode, shows spaced table badges, and routes live fixtures to WatchLive', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <StandingsScreen />
        </QueryClientProvider>,
      );
    });

    let texts = getAllText(renderer);
    expect(texts).toContain('Marina Cup');
    expect(texts).toContain('Points Table');
    expect(texts).toContain('F');
    expect(texts).toContain('Q');
    expect(texts).toContain('+1.80');
    expect(texts).toContain('-0.25');

    // Switch to Fixtures and confirm viewer-only routes to WatchLive
    const fixturesTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'standings-tab-fixtures' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      fixturesTab.props.onPress();
    });

    const watchBtn = renderer.root
      .findAll(node => typeof node.props.onPress === 'function')
      .find(n =>
        n
          .findAll(c => String(c.type) === 'Text')
          .some(t => t.props.children === 'Watch live'),
      );
    expect(watchBtn).toBeDefined();
    await ReactTestRenderer.act(async () => {
      watchBtn!.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('WatchLive', {
      matchId: 88,
      cupId: 10,
    });

    // Switch to Bracket tab
    const bracketTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'standings-tab-bracket' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      bracketTab.props.onPress();
    });
    texts = getAllText(renderer);
    expect(texts.length).toBeGreaterThan(0);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
