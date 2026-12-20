import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  useCupDetailsQuery,
  useMeQuery,
} from '../src/hooks/useTournamentQueries';
import CreatorTournamentScreen from '../src/screens/creator/tournament';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useMeQuery: jest.fn(),
    useCupDetailsQuery: jest.fn(),
  };
});

const mockCup = {
  id: 10,
  name: 'Marina Cup',
  venue: 'Marine Lines Ground',
  logo: null,
  size: 4,
  overs: 10,
  format: 'top3' as const,
  status: 'published' as const,
  ballType: 'tennis' as const,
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
      played: 3,
      won: 3,
      lost: 0,
      points: 6,
      forRuns: 180,
      against: 120,
      faced: 18,
      bowled: 18,
      nrr: 1.5,
      qualification: 'clinched_final' as const,
    },
    {
      id: 2,
      name: 'Coast Kings',
      played: 3,
      won: 2,
      lost: 1,
      points: 4,
      forRuns: 150,
      against: 140,
      faced: 18,
      bowled: 18,
      nrr: 0.25,
      qualification: 'qualified' as const,
    },
  ],
  fixtures: [
    {
      id: 50,
      cup: 10,
      stage: 'league' as const,
      bracketLabel: 'League',
      a: 1,
      b: 2,
      time: null,
      venue: 'Marine Lines Ground',
      video: null,
      status: 'live' as const,
      revision: 3,
    },
  ],
  awards: null,
};

function getAllText(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(n =>
      Array.isArray(n.props.children)
        ? n.props.children.join('')
        : String(n.props.children ?? ''),
    );
}

function renderScreen() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ReactTestRenderer.create(
    <QueryClientProvider client={client}>
      <CreatorTournamentScreen />
    </QueryClientProvider>,
  );
}

describe('CreatorTournamentScreen', () => {
  const mockedUseNav = useNavigation as jest.MockedFunction<
    typeof useNavigation
  >;
  const mockedUseMe = useMeQuery as jest.MockedFunction<typeof useMeQuery>;
  const mockedUseCup = useCupDetailsQuery as jest.MockedFunction<
    typeof useCupDetailsQuery
  >;
  const navigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseNav.mockReturnValue({ navigate } as any);
  });

  it('renders hero summary, standings badges, and switches to Bracket and Fixtures', async () => {
    mockedUseMe.mockReturnValue({
      data: {
        profile: { name: 'Jayesh', avatar: null },
        created: [
          {
            id: 10,
            name: 'Marina Cup',
            status: 'published',
            format: 'top3',
            logo: null,
          },
        ],
        memberships: [],
      },
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);
    mockedUseCup.mockReturnValue({
      data: mockCup,
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = renderScreen();
    });

    let texts = getAllText(renderer);
    expect(texts).toContain('Marina Cup');
    expect(texts).toContain('1 Live');
    expect(texts).toContain('Harbour Tigers');
    expect(texts).toContain('F');
    expect(texts).toContain('Q');
    expect(texts).toContain('+1.50');

    // Switch to Fixtures and tap Score
    const fixturesTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Fixtures' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      fixturesTab.props.onPress();
    });

    const matchCardBtn = renderer.root.findAll(
      node => typeof node.props.onPress === 'function',
    );
    const scoreBtn = matchCardBtn.find(n =>
      n
        .findAll(c => String(c.type) === 'Text')
        .some(t => t.props.children === 'Score'),
    );
    expect(scoreBtn).toBeDefined();
    await ReactTestRenderer.act(async () => {
      scoreBtn!.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('LiveScoring', {
      matchId: 50,
      cupId: 10,
    });

    // Switch to Bracket
    const bracketTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Bracket' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      bracketTab.props.onPress();
    });
    texts = getAllText(renderer);
    expect(texts).toContain('Configure Playoff Format');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('shows empty state with Create Tournament CTA when organizer has no cups', async () => {
    mockedUseMe.mockReturnValue({
      data: {
        profile: { name: 'Jayesh', avatar: null },
        created: [],
        memberships: [],
      },
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);
    mockedUseCup.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = renderScreen();
    });

    expect(getAllText(renderer)).toContain('No tournaments yet');
    const createBtn = renderer.root.find(
      node => node.props.title === 'Create Tournament',
    );
    await ReactTestRenderer.act(async () => {
      createBtn.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('CreateTournament');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
