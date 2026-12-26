import { createMMKV } from 'react-native-mmkv';
import type { AppMode } from '../types/api';

export const storage = createMMKV({
  id: 'inningshq-storage',
});

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  ACCESS_TOKEN_EXPIRY: 'ttlExpiry',
  PENDING_REFRESH_ID: 'pendingRefreshId',
  USER_PHONE_NUMBER: 'userPhoneNumber',
  USER_ROLES: 'userRoles',
  APP_MODE: 'appMode',
} as const;

export interface StoredSession {
  token: string;
  refreshToken: string;
  expiresIn: number;
}

export function normalizeAppRoles(raw?: readonly string[] | null): AppMode[] {
  if (!raw?.length) return ['viewer'];
  const unique = new Set<AppMode>();
  for (const role of raw) {
    if (role === 'viewer' || role === 'creator') {
      unique.add(role);
    }
  }
  return unique.size > 0 ? [...unique] : ['viewer'];
}

export const AppStorage = {
  getToken: () => storage.getString(STORAGE_KEYS.ACCESS_TOKEN) ?? null,
  getRefreshToken: () => storage.getString(STORAGE_KEYS.REFRESH_TOKEN) ?? null,
  getExpiresAt: () => storage.getNumber(STORAGE_KEYS.ACCESS_TOKEN_EXPIRY) ?? 0,
  getPendingRefreshId: () =>
    storage.getString(STORAGE_KEYS.PENDING_REFRESH_ID) ?? null,
  setPendingRefreshId: (id: string) =>
    storage.set(STORAGE_KEYS.PENDING_REFRESH_ID, id),
  clearPendingRefreshId: () => storage.remove(STORAGE_KEYS.PENDING_REFRESH_ID),
  setSession: ({ token, refreshToken, expiresIn }: StoredSession) => {
    storage.set(STORAGE_KEYS.ACCESS_TOKEN, token);
    storage.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    storage.set(
      STORAGE_KEYS.ACCESS_TOKEN_EXPIRY,
      Date.now() + expiresIn * 1000,
    );
    storage.remove(STORAGE_KEYS.PENDING_REFRESH_ID);
  },

  getPhone: () => storage.getString(STORAGE_KEYS.USER_PHONE_NUMBER) ?? null,
  setPhone: (phone: string) =>
    storage.set(STORAGE_KEYS.USER_PHONE_NUMBER, phone),

  getRoles: (): AppMode[] => {
    const raw = storage.getString(STORAGE_KEYS.USER_ROLES);
    if (!raw) return ['viewer'];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? normalizeAppRoles(parsed) : ['viewer'];
    } catch {
      return ['viewer'];
    }
  },
  setRoles: (roles: AppMode[]) => {
    storage.set(
      STORAGE_KEYS.USER_ROLES,
      JSON.stringify(normalizeAppRoles(roles)),
    );
  },

  getMode: (): AppMode =>
    storage.getString(STORAGE_KEYS.APP_MODE) === 'creator'
      ? 'creator'
      : 'viewer',
  setMode: (mode: AppMode) => storage.set(STORAGE_KEYS.APP_MODE, mode),

  clearAuth: () => {
    storage.remove(STORAGE_KEYS.ACCESS_TOKEN);
    storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
    storage.remove(STORAGE_KEYS.ACCESS_TOKEN_EXPIRY);
    storage.remove(STORAGE_KEYS.PENDING_REFRESH_ID);
    storage.remove(STORAGE_KEYS.USER_PHONE_NUMBER);
    storage.remove(STORAGE_KEYS.USER_ROLES);
    storage.remove(STORAGE_KEYS.APP_MODE);
  },
};
