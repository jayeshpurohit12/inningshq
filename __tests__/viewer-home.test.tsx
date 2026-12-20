import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../src/context/AuthContext';
import {
  useCupsQuery,
  useLiveMatchesQuery,
  useMatchesQuery,
  useMeQuery,
} from '../src/hooks/useTournamentQueries';
import HomeScreen from '../src/screens/viewer/home';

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
    useLiveMatchesQuery: jest.fn(),
    useMatchesQuery: jest.fn(),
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

describe('Viewer HomeScreen', () => {
  const navigate = jest.fn();
  const setMode = jest.fn();
  const mockedNav = useNavigation as jest.MockedFunction<typeof useNavigation>;
  const mockedAuth = useAuth as jest.MockedFunction<typeof useAuth>;
  const mockedMe = useMeQuery as jest.MockedFunction<typeof useMeQuery>;
  const mockedCups = useCupsQuery as jest.MockedFunction<typeof useCupsQuery>;
  const mockedLive = useLiveMatchesQuery as jest.MockedFunction<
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
        profile: { name: 'Aarav Shah', avatar: null },
        roles: ['viewer'],
        created: [],
        memberships: [
          {
            id: 1,
            cup: 10,
            team: 100,
            name: 'Aarav Shah',
            role: 'captain',
            teamName: 'Harbour Tigers',
            cupName: 'Marina Cup',
          },
        ],
      },
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);
    mockedCups.mockReturnValue({
      data: [
        {
          id: 10,
          name: 'Marina Cup',
          venue: 'Marine Lines Ground',
          logo: null,
          size: 4,
          overs: 10,
          format: 'top4',
          status: 'published',
          ballType: 'tennis',
          pointsPerWin: 2,
        },
      ],
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);
    mockedLive.mockReturnValue({
      data: [
        {
          id: 55,
          cup: 10,
          cupName: 'Marina Cup',
          teamAName: 'Harbour Tigers',
          teamBName: 'Coast Kings',
          stage: 'league',
          a: 100,
          b: 200,
          time: null,
          venue: 'Marine Lines Ground',
          video: null,
          status: 'live',
          revision: 4,
          state: {
            innings: [
              {
                team: 100,
                field: 200,
                target: 0,
                superOver: false,
                started: true,
                closed: true,
                runs: 84,
                balls: 60,
                wickets: 4,
                extras: 2,
                freeHit: false,
                bat: {},
                bowl: {},
                recent: [],
              },
              {
                team: 200,
                field: 100,
                target: 85,
                superOver: false,
                started: true,
                runs: 32,
                balls: 18,
                wickets: 1,
                extras: 1,
                freeHit: false,
                bat: {},
                bowl: {},
                recent: [],
              },
            ],
          },
        },
      ],
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);
    mockedMatches.mockReturnValue({
      data: [],
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);
  });

  it('hides Creator switch button for viewer-only users and renders team-matched live scores', async () => {
    mockedAuth.mockReturnValue({ canSwitchMode: false, setMode } as any);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <HomeScreen />
        </QueryClientProvider>,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('Hi, Aarav');
    expect(texts).toContain('Harbour Tigers');
    expect(texts).toContain('Captain');
    expect(texts).toContain('84/4 (10.0)');
    expect(texts).toContain('32/1 (3.0)');
    expect(texts).not.toContain('Creator');

    const watchBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel ===
          'Watch live Harbour Tigers vs Coast Kings' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      watchBtn.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('WatchLive', {
      matchId: 55,
      cupId: 10,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('shows Creator switcher for dual-role users and calls setMode("creator")', async () => {
    mockedAuth.mockReturnValue({ canSwitchMode: true, setMode } as any);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <HomeScreen />
        </QueryClientProvider>,
      );
    });

    const switchBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Switch to Creator mode' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      switchBtn.props.onPress();
    });
    expect(setMode).toHaveBeenCalledWith('creator');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
