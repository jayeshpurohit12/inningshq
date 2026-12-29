import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Alert, Modal } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { AuthApi } from '../src/apis/auth';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import {
  useCareerStatsQuery,
  useMeQuery,
} from '../src/hooks/useTournamentQueries';
import ProfileScreen from '../src/screens/common/profile';
import { AppStorage, STORAGE_KEYS, storage } from '../src/storage';
import { ApiError } from '../src/utils/error';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('../src/apis/auth', () => ({
  AuthApi: {
    updateProfile: jest.fn(),
    deleteAccount: jest.fn(),
    logout: jest.fn(),
  },
}));

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useMeQuery: jest.fn(),
    useCareerStatsQuery: jest.fn(),
  };
});

let latestAuth!: ReturnType<typeof useAuth>;

const AuthObserver: React.FC = () => {
  latestAuth = useAuth();
  return null;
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

function seedSignedInSession() {
  AppStorage.setSession({
    token: 'access-token-1',
    refreshToken: 'refresh-token-1',
    expiresIn: 900,
  });
  AppStorage.setPendingRefreshId('0123456789abcdef0123456789abcdef');
  AppStorage.setPhone('+919000000000');
  AppStorage.setRoles(['viewer', 'creator']);
  AppStorage.setMode('creator');
}

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('ProfileScreen - Delete Account', () => {
  const mockedUseNav = useNavigation as jest.MockedFunction<
    typeof useNavigation
  >;
  const mockedUseMe = useMeQuery as jest.MockedFunction<typeof useMeQuery>;
  const mockedUseCareer = useCareerStatsQuery as jest.MockedFunction<
    typeof useCareerStatsQuery
  >;
  const mockedDeleteAccount = AuthApi.deleteAccount as jest.MockedFunction<
    typeof AuthApi.deleteAccount
  >;

  let alertSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    storage.clearAll();
    seedSignedInSession();
    alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    mockedUseNav.mockReturnValue({ navigate: jest.fn() } as any);
    mockedUseMe.mockReturnValue({
      data: {
        profile: { name: 'Jayesh Patel', avatar: null },
        created: [],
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

  afterEach(() => {
    alertSpy.mockRestore();
  });

  async function mountProfile(showProfile = true) {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    client.setQueryData(['me'], { profile: { name: 'Jayesh Patel' } });
    client.setQueryData(['careerStats'], { matches: 5 });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <AuthProvider>
            <AuthObserver />
            {showProfile ? <ProfileScreen /> : null}
          </AuthProvider>
        </QueryClientProvider>,
      );
    });
    return { renderer, client };
  }

  function findDeleteRow(renderer: ReactTestRenderer.ReactTestRenderer) {
    return renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Delete Account' &&
        typeof node.props.onPress === 'function',
    );
  }

  function findButtonByTitle(
    renderer: ReactTestRenderer.ReactTestRenderer,
    title: string,
  ) {
    return renderer.root.find(node => node.props.title === title);
  }

  function findDeleteModal(renderer: ReactTestRenderer.ReactTestRenderer) {
    const modals = renderer.root.findAllByType(Modal);
    return modals.find(
      modal =>
        modal.findAll(node => node.props.title === 'Delete My Account').length >
        0,
    );
  }

  it('renders Delete Account button and opens confirmation sheet with soft-delete warning copy', async () => {
    const { renderer } = await mountProfile();

    const textsBefore = getAllText(renderer);
    expect(textsBefore).toContain('Delete Account');

    expect(findDeleteModal(renderer)).toBeUndefined();
    expect(
      renderer.root.findAllByType(Modal).every(m => m.props.visible === false),
    ).toBe(true);

    await ReactTestRenderer.act(async () => {
      findDeleteRow(renderer).props.onPress();
    });

    const deleteModalAfter = findDeleteModal(renderer);
    expect(deleteModalAfter?.props.visible).toBe(true);

    const combinedText = getAllText(renderer).join(' ').toLowerCase();
    expect(combinedText).toContain('profile');
    expect(combinedText).toContain('photo');
    expect(combinedText).toContain('session');
    expect(combinedText).toContain('scorecard');
    expect(combinedText).toContain('cannot be undone');

    expect(findButtonByTitle(renderer, 'Cancel')).toBeTruthy();
    expect(findButtonByTitle(renderer, 'Delete My Account')).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('closes sheet on Cancel without calling AuthApi.deleteAccount', async () => {
    const { renderer } = await mountProfile();

    await ReactTestRenderer.act(async () => {
      findDeleteRow(renderer).props.onPress();
    });
    expect(findDeleteModal(renderer)?.props.visible).toBe(true);

    const cancelBtn = findDeleteModal(renderer)!.find(
      node => node.props.title === 'Cancel',
    );
    await ReactTestRenderer.act(async () => {
      cancelBtn.props.onPress();
    });

    expect(findDeleteModal(renderer)).toBeUndefined();
    expect(
      renderer.root.findAllByType(Modal).every(m => m.props.visible === false),
    ).toBe(true);
    expect(mockedDeleteAccount).not.toHaveBeenCalled();
    expect(latestAuth.isAuthenticated).toBe(true);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('calls AuthApi.deleteAccount, clears query cache, and clears auth session on confirm', async () => {
    mockedDeleteAccount.mockResolvedValueOnce(undefined);
    const { renderer, client } = await mountProfile();
    const clearSpy = jest.spyOn(client, 'clear');

    expect(latestAuth.isAuthenticated).toBe(true);
    expect(client.getQueryData(['me'])).toBeDefined();

    await ReactTestRenderer.act(async () => {
      findDeleteRow(renderer).props.onPress();
    });

    await ReactTestRenderer.act(async () => {
      findButtonByTitle(renderer, 'Delete My Account').props.onPress();
    });

    expect(mockedDeleteAccount).toHaveBeenCalledTimes(1);
    expect(clearSpy).toHaveBeenCalled();
    expect(client.getQueryData(['me'])).toBeUndefined();
    expect(client.getQueryData(['careerStats'])).toBeUndefined();
    expect(latestAuth.isAuthenticated).toBe(false);
    expect(latestAuth.phone).toBeNull();
    expect(AppStorage.getToken()).toBeNull();
    expect(AppStorage.getRefreshToken()).toBeNull();
    expect(storage.getString(STORAGE_KEYS.PENDING_REFRESH_ID)).toBeUndefined();
    expect(alertSpy).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('sends only one DELETE /v1/me call on rapid double-tap', async () => {
    const deferred = createDeferred<void>();
    mockedDeleteAccount.mockReturnValueOnce(deferred.promise);
    const { renderer } = await mountProfile();

    await ReactTestRenderer.act(async () => {
      findDeleteRow(renderer).props.onPress();
    });

    const confirmBtn = findButtonByTitle(renderer, 'Delete My Account');
    await ReactTestRenderer.act(async () => {
      confirmBtn.props.onPress();
      confirmBtn.props.onPress();
    });

    expect(mockedDeleteAccount).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      deferred.resolve(undefined);
    });

    expect(latestAuth.isAuthenticated).toBe(false);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('clears local session cleanly on 401 without crashing or showing an error dialog', async () => {
    mockedDeleteAccount.mockRejectedValueOnce(
      new ApiError('Session expired', 401),
    );
    const { renderer, client } = await mountProfile();

    await ReactTestRenderer.act(async () => {
      findDeleteRow(renderer).props.onPress();
    });

    await ReactTestRenderer.act(async () => {
      findButtonByTitle(renderer, 'Delete My Account').props.onPress();
    });

    expect(mockedDeleteAccount).toHaveBeenCalledTimes(1);
    expect(latestAuth.isAuthenticated).toBe(false);
    expect(AppStorage.getToken()).toBeNull();
    expect(storage.getString(STORAGE_KEYS.PENDING_REFRESH_ID)).toBeUndefined();
    expect(client.getQueryData(['me'])).toBeUndefined();
    expect(alertSpy).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('keeps user signed in and surfaces an error alert on 500 failure', async () => {
    mockedDeleteAccount.mockRejectedValueOnce(
      new ApiError('Internal server error', 500),
    );
    const { renderer, client } = await mountProfile();

    await ReactTestRenderer.act(async () => {
      findDeleteRow(renderer).props.onPress();
    });

    await ReactTestRenderer.act(async () => {
      findButtonByTitle(renderer, 'Delete My Account').props.onPress();
    });

    expect(mockedDeleteAccount).toHaveBeenCalledTimes(1);
    expect(latestAuth.isAuthenticated).toBe(true);
    expect(AppStorage.getToken()).toBe('access-token-1');
    expect(client.getQueryData(['me'])).toBeDefined();
    expect(alertSpy).toHaveBeenCalledWith(
      'Delete failed',
      'Internal server error',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('clears session safely without updating state if unmounted while request is in flight', async () => {
    const deferred = createDeferred<void>();
    mockedDeleteAccount.mockReturnValueOnce(deferred.promise);
    const { renderer, client } = await mountProfile(true);
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      await ReactTestRenderer.act(async () => {
        findDeleteRow(renderer).props.onPress();
      });

      await ReactTestRenderer.act(async () => {
        findButtonByTitle(renderer, 'Delete My Account').props.onPress();
      });

      await ReactTestRenderer.act(async () => {
        renderer.update(
          <QueryClientProvider client={client}>
            <AuthProvider>
              <AuthObserver />
            </AuthProvider>
          </QueryClientProvider>,
        );
      });

      await ReactTestRenderer.act(async () => {
        deferred.resolve(undefined);
      });

      expect(mockedDeleteAccount).toHaveBeenCalledTimes(1);
      expect(latestAuth.isAuthenticated).toBe(false);
      expect(alertSpy).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });
});
