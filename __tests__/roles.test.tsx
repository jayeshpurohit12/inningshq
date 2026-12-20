import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  AuthProvider,
  useAuth,
  useAuthActions,
} from '../src/context/AuthContext';
import { AppStorage, STORAGE_KEYS, storage } from '../src/storage';

let latestAuth: ReturnType<typeof useAuth>;

const Probe: React.FC = () => {
  latestAuth = useAuth();
  return null;
};

function renderWithAuth() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ReactTestRenderer.create(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <Probe />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('DB-backed role enforcement', () => {
  beforeEach(() => {
    storage.clearAll();
  });

  it('clears saved appMode and roles on clearAuth so viewer never inherits creator mode', () => {
    AppStorage.setSession({
      token: 't1',
      refreshToken: 'r1',
      expiresIn: 900,
    });
    AppStorage.setPhone('+919000000000');
    AppStorage.setRoles(['viewer', 'creator']);
    AppStorage.setMode('creator');

    AppStorage.clearAuth();

    expect(storage.getString(STORAGE_KEYS.APP_MODE)).toBeUndefined();
    expect(storage.getString(STORAGE_KEYS.USER_ROLES)).toBeUndefined();
    expect(AppStorage.getMode()).toBe('viewer');
    expect(AppStorage.getRoles()).toEqual(['viewer']);
  });

  it('keeps viewer-only user locked to viewer mode even after setMode/toggleMode', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = renderWithAuth();
    });

    await ReactTestRenderer.act(async () => {
      latestAuth.signIn(
        {
          token: 'acc',
          refreshToken: 'ref',
          expiresIn: 900,
          refreshExpiresIn: 2_592_000,
          roles: ['viewer'],
        },
        '+917354360460',
      );
    });

    expect(latestAuth.mode).toBe('viewer');
    expect(latestAuth.canUseCreator).toBe(false);
    expect(latestAuth.canSwitchMode).toBe(false);

    await ReactTestRenderer.act(async () => {
      latestAuth.setMode('creator');
      latestAuth.toggleMode();
    });

    expect(latestAuth.mode).toBe('viewer');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('defaults creator-only user to creator mode and allows dual-role switching', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = renderWithAuth();
    });

    await ReactTestRenderer.act(async () => {
      latestAuth.signIn(
        {
          token: 'acc1',
          refreshToken: 'ref1',
          expiresIn: 900,
          refreshExpiresIn: 2_592_000,
          roles: ['creator'],
        },
        '+919000000000',
      );
    });

    expect(latestAuth.mode).toBe('creator');
    expect(latestAuth.canUseViewer).toBe(false);
    expect(latestAuth.canSwitchMode).toBe(false);

    await ReactTestRenderer.act(async () => {
      latestAuth.syncRoles(['viewer', 'creator']);
    });
    expect(latestAuth.canSwitchMode).toBe(true);

    await ReactTestRenderer.act(async () => {
      latestAuth.setMode('viewer');
    });
    expect(latestAuth.mode).toBe('viewer');

    // Revoking creator while in creator mode forces fallback to viewer
    await ReactTestRenderer.act(async () => {
      latestAuth.setMode('creator');
    });
    expect(latestAuth.mode).toBe('creator');

    await ReactTestRenderer.act(async () => {
      latestAuth.syncRoles(['viewer']);
    });
    expect(latestAuth.mode).toBe('viewer');
    expect(latestAuth.canUseCreator).toBe(false);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('does not re-render action-only consumers or duplicate renders on redundant mode/logout calls', async () => {
    let authRenders = 0;
    let actionRenders = 0;
    let actionsRef!: ReturnType<typeof useAuthActions>;

    const AuthObserver: React.FC = () => {
      authRenders += 1;
      latestAuth = useAuth();
      return null;
    };
    const ActionsObserver: React.FC = () => {
      actionRenders += 1;
      actionsRef = useAuthActions();
      return null;
    };

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <AuthProvider>
            <AuthObserver />
            <ActionsObserver />
          </AuthProvider>
        </QueryClientProvider>,
      );
    });

    const initialAuthRenders = authRenders;
    expect(actionRenders).toBe(1);

    await ReactTestRenderer.act(async () => {
      actionsRef.signIn(
        {
          token: 'acc2',
          refreshToken: 'ref2',
          expiresIn: 900,
          refreshExpiresIn: 2_592_000,
          roles: ['viewer', 'creator'],
        },
        '+919000000001',
      );
    });
    const afterSignInRenders = authRenders;
    expect(afterSignInRenders).toBeGreaterThan(initialAuthRenders);
    // Action-only consumer must NEVER re-render on auth state changes.
    expect(actionRenders).toBe(1);

    // Calling setMode with the already-active mode is a no-op (0 extra renders).
    await ReactTestRenderer.act(async () => {
      actionsRef.setMode('viewer');
    });
    expect(authRenders).toBe(afterSignInRenders);

    // Calling syncRoles with equivalent roles in different order is a no-op (0 extra renders).
    await ReactTestRenderer.act(async () => {
      actionsRef.syncRoles(['creator', 'viewer']);
    });
    expect(authRenders).toBe(afterSignInRenders);
    expect(actionRenders).toBe(1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
