import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AuthApi, type AuthTokensResponse } from '../apis/auth';
import { setUnauthorizedHandler } from '../apis/common/client';
import { clearOptimisticMatches } from '../hooks/useGlobalLiveFeed';
import { AppStorage, normalizeAppRoles } from '../storage';
import type { AppMode } from '../types/api';

const DEFAULT_ROLES: AppMode[] = ['viewer'];

interface AuthActions {
  signIn: (
    session: AuthTokensResponse,
    phone: string,
    preferredMode?: AppMode,
  ) => void;
  signOut: () => Promise<void>;
  clearSession: () => void;
  setMode: (mode: AppMode) => void;
  toggleMode: () => void;
  syncRoles: (roles?: AppMode[]) => void;
}

interface AuthContextValue extends AuthActions {
  token: string | null;
  phone: string | null;
  roles: AppMode[];
  mode: AppMode;
  canUseViewer: boolean;
  canUseCreator: boolean;
  canSwitchMode: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const AuthActionsContext = createContext<AuthActions | null>(null);

function resolveDefaultMode(roles: AppMode[], preferredMode?: AppMode): AppMode {
  if (preferredMode && roles.includes(preferredMode)) return preferredMode;
  if (roles.length === 1 && roles[0] === 'creator') return 'creator';
  return 'viewer';
}

function sameRoles(a: AppMode[], b: AppMode[]): boolean {
  if (a.length !== b.length) return false;
  return a.every(role => b.includes(role));
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const queryClient = useQueryClient();

  const [token, setToken] = useState<string | null>(() =>
    AppStorage.getToken(),
  );
  const [phone, setPhone] = useState<string | null>(() =>
    AppStorage.getPhone(),
  );
  const [roles, setRoles] = useState<AppMode[]>(() => {
    const stored = AppStorage.getRoles();
    return sameRoles(stored, DEFAULT_ROLES) ? DEFAULT_ROLES : stored;
  });
  const [mode, setModeState] = useState<AppMode>(() => {
    const initialRoles = AppStorage.getRoles();
    const storedMode = AppStorage.getMode();
    return initialRoles.includes(storedMode)
      ? storedMode
      : resolveDefaultMode(initialRoles);
  });

  const tokenRef = useRef<string | null>(token);
  const phoneRef = useRef<string | null>(phone);
  const rolesRef = useRef<AppMode[]>(roles);
  const modeRef = useRef<AppMode>(mode);

  const clearLocalSession = useCallback(() => {
    const alreadyCleared =
      tokenRef.current === null &&
      phoneRef.current === null &&
      sameRoles(rolesRef.current, DEFAULT_ROLES) &&
      modeRef.current === 'viewer';

    AppStorage.clearAuth();
    clearOptimisticMatches();
    if (alreadyCleared) return;

    tokenRef.current = null;
    phoneRef.current = null;
    rolesRef.current = DEFAULT_ROLES;
    modeRef.current = 'viewer';

    setToken(null);
    setPhone(null);
    setRoles(prev => (sameRoles(prev, DEFAULT_ROLES) ? prev : DEFAULT_ROLES));
    setModeState('viewer');
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(clearLocalSession);
    return () => setUnauthorizedHandler(null);
  }, [clearLocalSession]);

  const signIn = useCallback(
    (
      session: AuthTokensResponse,
      nextPhone: string,
      preferredMode?: AppMode,
    ) => {
      const normalized = normalizeAppRoles(session.roles);
      const nextRoles = sameRoles(normalized, DEFAULT_ROLES)
        ? DEFAULT_ROLES
        : normalized;
      const nextMode = resolveDefaultMode(nextRoles, preferredMode);

      AppStorage.setSession(session);
      AppStorage.setPhone(nextPhone);
      AppStorage.setRoles(nextRoles);
      AppStorage.setMode(nextMode);

      tokenRef.current = session.token;
      phoneRef.current = nextPhone;
      rolesRef.current = nextRoles;
      modeRef.current = nextMode;

      setToken(session.token);
      setPhone(nextPhone);
      setRoles(prev => (sameRoles(prev, nextRoles) ? prev : nextRoles));
      setModeState(nextMode);
    },
    [],
  );

  const signOut = useCallback(async () => {
    try {
      await AuthApi.logout();
    } catch {
    } finally {
      clearLocalSession();
    }
  }, [clearLocalSession]);

  const syncRoles = useCallback((incoming?: AppMode[]) => {
    if (!incoming) return;
    const normalized = normalizeAppRoles(incoming);
    const nextRoles = sameRoles(normalized, DEFAULT_ROLES)
      ? DEFAULT_ROLES
      : normalized;

    if (!sameRoles(rolesRef.current, nextRoles)) {
      AppStorage.setRoles(nextRoles);
      rolesRef.current = nextRoles;
      setRoles(nextRoles);
    }

    if (!nextRoles.includes(modeRef.current)) {
      const fallback = resolveDefaultMode(nextRoles);
      AppStorage.setMode(fallback);
      modeRef.current = fallback;
      setModeState(fallback);
    }
  }, []);

  const setMode = useCallback((next: AppMode) => {
    if (!rolesRef.current.includes(next)) return;
    if (modeRef.current === next) return;
    AppStorage.setMode(next);
    modeRef.current = next;
    setModeState(next);
  }, []);

  const toggleMode = useCallback(() => {
    const next: AppMode = modeRef.current === 'viewer' ? 'creator' : 'viewer';
    if (!rolesRef.current.includes(next)) return;
    AppStorage.setMode(next);
    modeRef.current = next;
    setModeState(next);
  }, []);

  const actions = useMemo<AuthActions>(
    () => ({
      signIn,
      signOut,
      clearSession: clearLocalSession,
      setMode,
      toggleMode,
      syncRoles,
    }),
    [signIn, signOut, clearLocalSession, setMode, toggleMode, syncRoles],
  );

  const canUseViewer = roles.includes('viewer');
  const canUseCreator = roles.includes('creator');
  const canSwitchMode = canUseViewer && canUseCreator;

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      phone,
      roles,
      mode,
      canUseViewer,
      canUseCreator,
      canSwitchMode,
      isAuthenticated: Boolean(token),
      ...actions,
    }),
    [
      token,
      phone,
      roles,
      mode,
      canUseViewer,
      canUseCreator,
      canSwitchMode,
      actions,
    ],
  );

  return (
    <AuthActionsContext.Provider value={actions}>
      <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    </AuthActionsContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function useAuthActions() {
  const ctx = useContext(AuthActionsContext);
  if (!ctx) throw new Error('useAuthActions must be used inside AuthProvider');
  return ctx;
}
