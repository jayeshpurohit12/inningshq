import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { TextInput } from 'react-native';
import { AuthApi } from '../src/apis/auth';
import {
  useCareerStatsQuery,
  useMeQuery,
} from '../src/hooks/useTournamentQueries';
import ProfileScreen from '../src/screens/common/profile';

const mockSetMode = jest.fn();
const mockSignOut = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('../src/apis/auth', () => ({
  AuthApi: {
    updateProfile: jest.fn(),
  },
}));

jest.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({
    phone: '+919000000000',
    roles: ['viewer', 'creator'],
    mode: 'creator',
    canUseViewer: true,
    canUseCreator: true,
    canSwitchMode: true,
    setMode: mockSetMode,
    signOut: mockSignOut,
  }),
}));

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useMeQuery: jest.fn(),
    useCareerStatsQuery: jest.fn(),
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

describe('ProfileScreen (Creator)', () => {
  const navigate = jest.fn();
  const mockedUseNav = useNavigation as jest.MockedFunction<
    typeof useNavigation
  >;
  const mockedUseMe = useMeQuery as jest.MockedFunction<typeof useMeQuery>;
  const mockedUseCareer = useCareerStatsQuery as jest.MockedFunction<
    typeof useCareerStatsQuery
  >;
  const mockedUpdateProfile = AuthApi.updateProfile as jest.MockedFunction<
    typeof AuthApi.updateProfile
  >;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseNav.mockReturnValue({ navigate } as any);
    mockedUseMe.mockReturnValue({
      data: {
        profile: { name: 'Jayesh Patel', avatar: null },
        created: [
          {
            id: 1,
            name: 'Marina Cup',
            status: 'published',
            format: 'top4',
            logo: null,
          },
          {
            id: 2,
            name: 'Night Premier',
            status: 'draft',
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
    mockedUseCareer.mockReturnValue({
      data: {
        tournaments: 0,
        matches: 0,
        batting: {
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          outs: 0,
          highest: 0,
          strikeRate: 0,
        },
        bowling: { balls: 0, overs: '0.0', runs: 0, wickets: 0, economy: 0 },
        fielding: { dismissals: 0 },
        mvp: 0,
      },
      isRefetching: false,
      refetch: jest.fn(),
    } as any);
  });

  it('renders organizer summary, tournament shortcuts, and switches to Viewer mode', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <ProfileScreen />
        </QueryClientProvider>,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('Jayesh Patel');
    expect(texts).toContain('Verified Organizer');
    expect(texts).toContain('Marina Cup');
    expect(texts).toContain('Night Premier');

    const openCupBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Open Marina Cup' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      openCupBtn.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith('Standings', { cupId: 1 });

    const viewerTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Viewer mode' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      viewerTab.props.onPress();
    });
    expect(mockSetMode).toHaveBeenCalledWith('viewer');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('updates display name through the edit modal', async () => {
    mockedUpdateProfile.mockResolvedValueOnce({
      name: 'Jayesh Sharma',
      avatar: null,
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <ProfileScreen />
        </QueryClientProvider>,
      );
    });

    const editBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Edit display name' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      editBtn.props.onPress();
    });

    const input = renderer.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      input.props.onChangeText('Jayesh Sharma');
    });

    const saveBtn = renderer.root.find(
      node => node.props.title === 'Save Name',
    );
    await ReactTestRenderer.act(async () => {
      saveBtn.props.onPress();
    });

    expect(mockedUpdateProfile).toHaveBeenCalledWith({ name: 'Jayesh Sharma' });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
