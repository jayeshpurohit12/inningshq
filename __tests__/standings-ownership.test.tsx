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

function makeCup(isOwner?: boolean) {
  return {
    id: 10,
    name: 'Marina Cup',
    venue: 'Marine Lines',
    logo: null,
    size: 4,
    overs: 10,
    format: 'top3' as const,
    status: 'published' as const,
    ballType: 'tennis' as const,
    pointsPerWin: 2,
    ...(isOwner !== undefined ? { isOwner } : {}),
    teams: [
      { id: 1, cup: 10, icon: '', name: 'Harbour Tigers' },
      { id: 2, cup: 10, icon: '', name: 'Coast Kings' },
    ],
    players: [],
    standings: [],
    fixtures: [
      {
        id: 88,
        cup: 10,
        stage: 'league' as const,
        bracketLabel: 'League 1',
        a: 1,
        b: 2,
        time: null,
        venue: 'Marine Lines',
        video: null,
        status: 'live' as const,
        revision: 3,
      },
      {
        id: 89,
        cup: 10,
        stage: 'league' as const,
        bracketLabel: 'League 2',
        a: 2,
        b: 1,
        time: null,
        venue: 'Marine Lines',
        video: null,
        status: 'scheduled' as const,
        revision: 1,
      },
    ],
    awards: null,
  };
}

function findButtonByText(
  renderer: ReactTestRenderer.ReactTestRenderer,
  label: string,
) {
  return renderer.root
    .findAll(node => typeof node.props.onPress === 'function')
    .find(n =>
      n
        .findAll(c => String(c.type) === 'Text')
        .some(t => t.props.children === label),
    );
}

describe('StandingsScreen strict ownership gating', () => {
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
    mockedMe.mockReturnValue({
      data: {
        profile: { name: 'Aarav', avatar: null },
        roles: ['viewer', 'creator'],
        created: [],
        memberships: [],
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
  });

  async function renderOnFixtures(
    auth: { mode: 'creator' | 'viewer'; canUseCreator: boolean },
    isOwner?: boolean,
  ) {
    mockedAuth.mockReturnValue(auth as any);
    mockedCup.mockReturnValue({
      data: makeCup(isOwner),
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);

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

    const fixturesTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'standings-tab-fixtures' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      fixturesTab.props.onPress();
    });

    return renderer;
  }

  it('shows Score/Start and navigates to LiveScoring/Toss for creator viewing own cup (isOwner: true)', async () => {
    const renderer = await renderOnFixtures(
      { mode: 'creator', canUseCreator: true },
      true,
    );

    const scoreBtn = findButtonByText(renderer, 'Score');
    const startBtn = findButtonByText(renderer, 'Start');
    expect(scoreBtn).toBeDefined();
    expect(startBtn).toBeDefined();
    expect(findButtonByText(renderer, 'Watch live')).toBeUndefined();
    expect(findButtonByText(renderer, 'Details')).toBeUndefined();

    await ReactTestRenderer.act(async () => {
      scoreBtn!.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('LiveScoring', {
      matchId: 88,
      cupId: 10,
    });

    await ReactTestRenderer.act(async () => {
      startBtn!.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('Toss', {
      matchId: 89,
      cupId: 10,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('shows Watch live/Details and navigates to WatchLive for creator viewing another creator cup (isOwner: false)', async () => {
    const renderer = await renderOnFixtures(
      { mode: 'creator', canUseCreator: true },
      false,
    );

    const watchBtn = findButtonByText(renderer, 'Watch live');
    const detailsBtn = findButtonByText(renderer, 'Details');
    expect(watchBtn).toBeDefined();
    expect(detailsBtn).toBeDefined();
    expect(findButtonByText(renderer, 'Score')).toBeUndefined();
    expect(findButtonByText(renderer, 'Start')).toBeUndefined();

    await ReactTestRenderer.act(async () => {
      watchBtn!.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('WatchLive', {
      matchId: 88,
      cupId: 10,
    });

    await ReactTestRenderer.act(async () => {
      detailsBtn!.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('WatchLive', {
      matchId: 89,
      cupId: 10,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('fails closed to Watch live/Details when creator views a cup with isOwner undefined', async () => {
    const renderer = await renderOnFixtures(
      { mode: 'creator', canUseCreator: true },
      undefined,
    );

    const watchBtn = findButtonByText(renderer, 'Watch live');
    const detailsBtn = findButtonByText(renderer, 'Details');
    expect(watchBtn).toBeDefined();
    expect(detailsBtn).toBeDefined();
    expect(findButtonByText(renderer, 'Score')).toBeUndefined();
    expect(findButtonByText(renderer, 'Start')).toBeUndefined();

    await ReactTestRenderer.act(async () => {
      watchBtn!.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('WatchLive', {
      matchId: 88,
      cupId: 10,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('shows Watch live/Details for viewer on any cup even if isOwner is true', async () => {
    const renderer = await renderOnFixtures(
      { mode: 'viewer', canUseCreator: true },
      true,
    );

    const watchBtn = findButtonByText(renderer, 'Watch live');
    const detailsBtn = findButtonByText(renderer, 'Details');
    expect(watchBtn).toBeDefined();
    expect(detailsBtn).toBeDefined();
    expect(findButtonByText(renderer, 'Score')).toBeUndefined();
    expect(findButtonByText(renderer, 'Start')).toBeUndefined();

    await ReactTestRenderer.act(async () => {
      watchBtn!.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('WatchLive', {
      matchId: 88,
      cupId: 10,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
