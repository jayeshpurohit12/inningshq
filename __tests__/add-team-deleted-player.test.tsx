import React from 'react';
import { Alert, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CreatorCupsApi } from '../src/apis/creator/cups';
import {
  QueryKeys,
  useCupDetailsQuery,
} from '../src/hooks/useTournamentQueries';
import AddTeamScreen from '../src/screens/creator/add-team';

jest.mock('../src/apis/creator/cups', () => ({
  CreatorCupsApi: {
    getTeam: jest.fn(),
    updateTeam: jest.fn(),
    updatePlayer: jest.fn(),
    addTeam: jest.fn(),
  },
}));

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

async function flushPromises() {
  for (let i = 0; i < 6; i += 1) {
    await Promise.resolve();
  }
}

describe('AddTeamScreen deleted-player editing', () => {
  const mockedGetTeam = CreatorCupsApi.getTeam as jest.MockedFunction<
    typeof CreatorCupsApi.getTeam
  >;
  const mockedUpdateTeam = CreatorCupsApi.updateTeam as jest.MockedFunction<
    typeof CreatorCupsApi.updateTeam
  >;
  const mockedCupQuery = useCupDetailsQuery as jest.MockedFunction<
    typeof useCupDetailsQuery
  >;
  const goBack = jest.fn();
  const navigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    mockedCupQuery.mockReturnValue({
      data: {
        id: 10,
        name: 'Marina Cup',
        venue: 'Marine Lines',
        logo: null,
        size: 3,
        overs: 6,
        format: 'top3',
        status: 'draft',
        ballType: 'tennis',
        pointsPerWin: 2,
        isOwner: true,
        teams: [{ id: 5, cup: 10, icon: 'HT', name: 'Harbour Tigers' }],
        players: [],
        standings: [],
        fixtures: [],
        awards: null,
      },
    } as any);
  });

  async function renderEditTeam(
    players: Array<{
      id: number;
      name: string;
      phone: string;
      gender: 'male' | 'female' | 'other' | 'unspecified';
      role: 'captain' | 'vice' | 'player';
      deleted?: boolean;
    }>,
    locked = false,
  ) {
    mockedGetTeam.mockResolvedValue({
      id: 5,
      cup: 10,
      name: 'Harbour Tigers',
      icon: 'HT',
      locked,
      players,
    });
    mockedUpdateTeam.mockResolvedValue({
      id: 5,
      cup: 10,
      name: 'Harbour Tigers',
      icon: 'HT',
    });

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateSpy = jest.spyOn(client, 'invalidateQueries');

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <AddTeamScreen
            navigation={{ goBack, navigate } as any}
            route={{
              key: 'AddTeam-1',
              name: 'AddTeam',
              params: { cupId: 10, teamId: 5 },
            }}
          />
        </QueryClientProvider>,
      );
      await flushPromises();
    });

    return { renderer, client, invalidateSpy };
  }

  it('displays Deleted user label (never tombstones), preserves id + empty phone on save, and invalidates cup cache', async () => {
    const { renderer, invalidateSpy } = await renderEditTeam([
      {
        id: 101,
        name: 'Aarav',
        phone: '+919876543210',
        gender: 'male',
        role: 'captain',
      },
      {
        id: 102,
        name: 'Former Player 1',
        phone: '',
        gender: 'male',
        role: 'vice',
        deleted: true,
      },
      {
        id: 103,
        name: 'Former Player 2',
        phone: 'deleted:999999',
        gender: 'female',
        role: 'player',
      },
    ]);

    const texts = getAllText(renderer);
    expect(texts.some(t => t.includes('Deleted user'))).toBe(true);
    expect(texts.some(t => t.includes('deleted:'))).toBe(false);

    // Edit Former Player 1 name without entering a phone number
    const editBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Edit Former Player 1' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      editBtn.props.onPress();
    });

    const editTexts = getAllText(renderer);
    expect(editTexts.some(t => t.includes('Deleted user'))).toBe(true);

    const playerNameInput = renderer.root.find(
      node =>
        node.type === TextInput && node.props.placeholder === 'Aarav Shah',
    );
    await ReactTestRenderer.act(async () => {
      playerNameInput.props.onChangeText('Former Player Renamed');
    });

    const updatePlayerBtn = renderer.root.find(
      node =>
        node.props.title === 'Update Player' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      updatePlayerBtn.props.onPress();
      await flushPromises();
    });

    // Should NOT show phone validation error
    expect(getAllText(renderer)).not.toContain('Mobile number is required');
    expect(getAllText(renderer)).toContain('Former Player Renamed');

    // Save Changes sends id + phone: "" for unchanged deleted slots and invalidates cup query
    const saveBtn = renderer.root.find(
      node =>
        node.props.title === 'Save Changes' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      saveBtn.props.onPress();
      await flushPromises();
    });

    expect(mockedUpdateTeam).toHaveBeenCalledWith(10, 5, {
      name: 'Harbour Tigers',
      icon: 'HT',
      iconFile: undefined,
      players: [
        {
          id: 101,
          name: 'Aarav',
          phone: '+919876543210',
          gender: 'male',
          role: 'captain',
        },
        {
          id: 102,
          name: 'Former Player Renamed',
          phone: '',
          gender: 'male',
          role: 'vice',
        },
        {
          id: 103,
          name: 'Former Player 2',
          phone: '',
          gender: 'female',
          role: 'player',
        },
      ],
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: QueryKeys.cup(10) });
    expect(goBack).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('removes only the clicked deleted player when two deleted slots exist', async () => {
    const { renderer } = await renderEditTeam([
      {
        id: 101,
        name: 'Aarav',
        phone: '+919876543210',
        gender: 'male',
        role: 'captain',
      },
      {
        id: 102,
        name: 'Deleted One',
        phone: '',
        gender: 'male',
        role: 'vice',
        deleted: true,
      },
      {
        id: 103,
        name: 'Deleted Two',
        phone: '',
        gender: 'female',
        role: 'player',
        deleted: true,
      },
    ]);

    const removeBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Remove Deleted One' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      removeBtn.props.onPress();
    });

    const texts = getAllText(renderer);
    expect(texts).not.toContain('Deleted One');
    expect(texts).toContain('Deleted Two');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('replaces deleted slot with a new phone when 10 digits are entered', async () => {
    const { renderer } = await renderEditTeam([
      {
        id: 101,
        name: 'Aarav',
        phone: '+919876543210',
        gender: 'male',
        role: 'captain',
      },
      {
        id: 102,
        name: 'Former Player',
        phone: '',
        gender: 'male',
        role: 'vice',
        deleted: true,
      },
      {
        id: 103,
        name: 'Riya',
        phone: '+919111111111',
        gender: 'female',
        role: 'player',
      },
    ]);

    const editBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Edit Former Player' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      editBtn.props.onPress();
    });

    const phoneInput = renderer.root.find(
      node =>
        node.type === TextInput && node.props.placeholder === '9876543210',
    );
    await ReactTestRenderer.act(async () => {
      phoneInput.props.onChangeText('9222222222');
    });

    const updatePlayerBtn = renderer.root.find(
      node =>
        node.props.title === 'Update Player' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      updatePlayerBtn.props.onPress();
      await flushPromises();
    });

    const saveBtn = renderer.root.find(
      node =>
        node.props.title === 'Save Changes' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      saveBtn.props.onPress();
      await flushPromises();
    });

    expect(mockedUpdateTeam).toHaveBeenCalledWith(10, 5, {
      name: 'Harbour Tigers',
      icon: 'HT',
      iconFile: undefined,
      players: [
        {
          id: 101,
          name: 'Aarav',
          phone: '+919876543210',
          gender: 'male',
          role: 'captain',
        },
        {
          id: 102,
          name: 'Former Player',
          phone: '+919222222222',
          gender: 'male',
          role: 'vice',
        },
        {
          id: 103,
          name: 'Riya',
          phone: '+919111111111',
          gender: 'female',
          role: 'player',
        },
      ],
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('omits phone when updating an unchanged deleted player on a locked roster', async () => {
    const mockedUpdatePlayer = CreatorCupsApi.updatePlayer as jest.MockedFunction<
      typeof CreatorCupsApi.updatePlayer
    >;
    mockedUpdatePlayer.mockResolvedValue({
      id: 102,
      name: 'Former Locked',
      phone: '',
      gender: 'male',
      role: 'vice',
    });

    const { renderer } = await renderEditTeam(
      [
        {
          id: 101,
          name: 'Aarav',
          phone: '+919876543210',
          gender: 'male',
          role: 'captain',
        },
        {
          id: 102,
          name: 'Former Player',
          phone: '',
          gender: 'male',
          role: 'vice',
          deleted: true,
        },
        {
          id: 103,
          name: 'Riya',
          phone: '+919111111111',
          gender: 'female',
          role: 'player',
        },
      ],
      true,
    );

    const editBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Edit Former Player' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      editBtn.props.onPress();
    });

    const nameInput = renderer.root.find(
      node =>
        node.type === TextInput && node.props.placeholder === 'Aarav Shah',
    );
    await ReactTestRenderer.act(async () => {
      nameInput.props.onChangeText('Former Locked');
    });

    const updatePlayerBtn = renderer.root.find(
      node =>
        node.props.title === 'Update Player' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      updatePlayerBtn.props.onPress();
      await flushPromises();
    });

    expect(mockedUpdatePlayer).toHaveBeenCalledWith(10, 5, 102, {
      name: 'Former Locked',
      gender: 'male',
      role: 'vice',
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
