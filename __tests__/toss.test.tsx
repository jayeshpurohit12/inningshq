import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {CreatorMatchesApi} from '../src/apis/creator/matches';
import {
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../src/hooks/useTournamentQueries';
import TossScreen from '../src/screens/creator/toss';

jest.mock('../src/apis/creator/matches', () => ({
  CreatorMatchesApi: {
    recordEvent: jest.fn(),
    updateMetadata: jest.fn(),
  },
}));

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useCupDetailsQuery: jest.fn(),
    useMatchSnapshotQuery: jest.fn(),
  };
});

const mockCup = {
  id: 1,
  name: 'Marina Cup',
  venue: 'Marine Lines Ground',
  logo: null,
  size: 2,
  overs: 10,
  format: 'top4' as const,
  status: 'published' as const,
  ballType: 'tennis' as const,
  pointsPerWin: 2,
  teams: [
    {id: 10, cup: 1, icon: '', name: 'Harbour Tigers'},
    {id: 20, cup: 1, icon: '', name: 'Coast Kings'},
  ],
  players: [
    {id: 101, team: 10, name: 'Aarav Shah', role: 'captain' as const},
    {id: 102, team: 10, name: 'Dev Rao', role: 'vice' as const},
    {id: 201, team: 20, name: 'Kabir Ali', role: 'captain' as const},
    {id: 202, team: 20, name: 'Rohan Nair', role: 'player' as const},
  ],
  standings: [],
  fixtures: [],
  awards: null,
};

const baseMatch = {
  id: 99,
  cup: 1,
  stage: 'league' as const,
  a: 10,
  b: 20,
  time: '2026-12-25T10:30:00.000Z',
  venue: 'Marine Lines Ground',
  video: null,
  status: 'scheduled' as const,
  revision: 0,
  state: {},
};

function createNavigation() {
  return {
    goBack: jest.fn(),
    replace: jest.fn(),
    navigate: jest.fn(),
  } as any;
}

function renderToss(navigation: any) {
  const client = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  });
  return ReactTestRenderer.create(
    <QueryClientProvider client={client}>
      <TossScreen
        navigation={navigation}
        route={{params: {matchId: 99, cupId: 1}} as any}
      />
    </QueryClientProvider>,
  );
}

describe('TossScreen', () => {
  const mockedUseCup = useCupDetailsQuery as jest.MockedFunction<
    typeof useCupDetailsQuery
  >;
  const mockedUseMatch = useMatchSnapshotQuery as jest.MockedFunction<
    typeof useMatchSnapshotQuery
  >;
  const mockedRecordEvent =
    CreatorMatchesApi.recordEvent as jest.MockedFunction<
      typeof CreatorMatchesApi.recordEvent
    >;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockedUseCup.mockReturnValue({
      data: mockCup,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as any);
    mockedUseMatch.mockReturnValue({
      data: baseMatch,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as any);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('submits selected toss winner and bowl decision then routes to OpeningPlayers', async () => {
    mockedRecordEvent.mockResolvedValueOnce({
      ...baseMatch,
      revision: 1,
      state: {toss: {type: 'toss', winner: 20, choice: 'bowl'}},
    });
    const navigation = createNavigation();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = renderToss(navigation);
    });

    const radios = renderer.root.findAll(
      node => node.props.accessibilityRole === 'radio',
    );
    const coastKingsCard = radios.find(
      n => n.props.accessibilityLabel === 'Toss winner Coast Kings',
    );
    const bowlToggle = radios.find(
      n => n.props.accessibilityLabel === 'Elect to bowl',
    );

    expect(coastKingsCard).toBeDefined();
    expect(bowlToggle).toBeDefined();

    await ReactTestRenderer.act(async () => {
      coastKingsCard!.props.onPress();
      bowlToggle!.props.onPress();
    });

    const textNodes = renderer.root
      .findAll(node => String(node.type) === 'Text')
      .map(n =>
        Array.isArray(n.props.children)
          ? n.props.children.join('')
          : String(n.props.children ?? ''),
      );
    expect(
      textNodes.some(t =>
        t.includes('Coast Kings won the toss and elected to bowl first.'),
      ),
    ).toBe(true);

    const cta = renderer.root.find(
      node => node.props.title === 'Confirm Toss',
    );
    await ReactTestRenderer.act(async () => {
      await cta.props.onPress();
    });

    expect(mockedRecordEvent).toHaveBeenCalledWith(99, 0, {
      type: 'toss',
      winner: 20,
      choice: 'bowl',
    });
    expect(navigation.replace).toHaveBeenCalledWith('OpeningPlayers', {
      matchId: 99,
      cupId: 1,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('locks controls when toss is already recorded and opens OpeningPlayers directly', async () => {
    mockedUseMatch.mockReturnValue({
      data: {
        ...baseMatch,
        revision: 1,
        state: {toss: {type: 'toss', winner: 10, choice: 'bat'}},
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as any);

    const navigation = createNavigation();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = renderToss(navigation);
    });

    expect(JSON.stringify(renderer.toJSON())).toContain(
      'Toss already recorded',
    );

    const cta = renderer.root.find(
      node => node.props.title === 'Select Opening Players',
    );
    await ReactTestRenderer.act(async () => {
      await cta.props.onPress();
    });

    expect(mockedRecordEvent).not.toHaveBeenCalled();
    expect(navigation.replace).toHaveBeenCalledWith('OpeningPlayers', {
      matchId: 99,
      cupId: 1,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

    const mockedUpdateMetadata =
    CreatorMatchesApi.updateMetadata as jest.MockedFunction<
      typeof CreatorMatchesApi.updateMetadata
    >;

  it('blocks confirming toss when a team does not match the tournament squad size', async () => {
    mockedUseCup.mockReturnValue({
      data: {
        ...mockCup,
        size: 12,
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as any);

    const navigation = createNavigation();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = renderToss(navigation);
    });

    const json = JSON.stringify(renderer.toJSON());
    expect(json).toContain('Squad needs players');
    expect(json).toContain('Add 10 more to start.');

    const cta = renderer.root.find(
      node => node.props.title === 'Confirm Toss',
    );
    expect(cta.props.disabled).toBe(true);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('lets creator change overs on a Semi-Final or Final before toss', async () => {
    const semiMatch = {...baseMatch, stage: 'semi' as const, overs: null};
    mockedUseMatch.mockReturnValue({
      data: semiMatch,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as any);
    mockedUpdateMetadata.mockResolvedValueOnce({
      ...semiMatch,
      revision: 1,
      overs: 15,
    });

    const navigation = createNavigation();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = renderToss(navigation);
    });

    const oversBtn = renderer.root.find(
      node => node.props.accessibilityLabel === 'Change match overs',
    );
    await ReactTestRenderer.act(async () => {
      oversBtn.props.onPress();
    });

    const modal = renderer.root.find(
      node => node.props.title === 'Semi-Final overs per innings',
    );
    await ReactTestRenderer.act(async () => {
      await modal.props.onSelect(15);
    });

    expect(mockedUpdateMetadata).toHaveBeenCalledWith(99, {
      revision: 0,
      overs: 15,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('blocks confirming toss when a team has fewer than 2 players', async () => {
    mockedUseCup.mockReturnValue({
      data: {
        ...mockCup,
        players: mockCup.players.filter(p => p.team !== 20 || p.id === 201),
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as any);

    const navigation = createNavigation();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = renderToss(navigation);
    });

    expect(JSON.stringify(renderer.toJSON())).toContain('Squad needs players');

    const cta = renderer.root.find(
      node => node.props.title === 'Confirm Toss',
    );
    expect(cta.props.disabled).toBe(true);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
