import { fetch as nitroFetch } from 'react-native-nitro-fetch';
import Config from '../../constants/Config';
import { AppStorage, type StoredSession } from '../../storage';
import { ApiError } from '../../utils/error';

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
  retries?: number;
  timeoutMs?: number;
  headers?: Record<string, string>;
  _retry?: boolean;
}

const EXPIRY_BUFFER_MS = 30_000;
const REFRESH_TIMEOUT_MS = 20_000;
const REFRESH_ID_PATTERN = /^[a-f0-9]{32}$/;

function createRefreshId(): string {
  const bytes = new Uint8Array(16);
  const cryptoObj = (
    globalThis as {
      crypto?: { getRandomValues?: (arr: Uint8Array) => Uint8Array };
    }
  ).crypto;
  if (typeof cryptoObj?.getRandomValues === 'function') {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

function getOrCreateRefreshId(): string {
  const existing = AppStorage.getPendingRefreshId();
  if (existing && REFRESH_ID_PATTERN.test(existing)) return existing;
  const next = createRefreshId();
  AppStorage.setPendingRefreshId(next);
  return next;
}

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

let refreshPromise: Promise<string | null> | null = null;

export async function refreshAuthToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = AppStorage.getRefreshToken();
    if (!refreshToken || !Config.apiBaseUrl) {
      if (!refreshToken) onUnauthorized?.();
      return null;
    }

    const refreshId = getOrCreateRefreshId();
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      Math.max(Config.requestTimeoutMs, REFRESH_TIMEOUT_MS),
    );
    let shouldLogout = false;
    try {
      const res = await nitroFetch(`${Config.apiBaseUrl}/v1/auth/refresh`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Refresh-Id': refreshId,
        },
        body: JSON.stringify({ refreshToken }),
        signal: controller.signal as any,
      });

      if (!res.ok) {
        // Only an explicit 401 from /v1/auth/refresh means the refresh token
        // was rejected/expired/revoked. 400/403/429/5xx can come from proxies,
        // WAFs, or rate limiters and must NOT wipe a valid 30-day session.
        shouldLogout = res.status === 401;
        throw new ApiError('Session expired', res.status);
      }

      const json = (await res.json()) as Partial<StoredSession>;
      if (!json.token || !json.refreshToken || !json.expiresIn) {
        // Treat malformed/truncated 200 payload as transient (do not wipe session).
        throw new ApiError('Invalid refresh response', 502);
      }

      // Guard against overwriting a newer session (or replaying a previous
      // account's in-flight request under a newly signed-in account).
      if (AppStorage.getRefreshToken() !== refreshToken) {
        return null;
      }

      AppStorage.setSession({
        token: json.token,
        refreshToken: json.refreshToken,
        expiresIn: json.expiresIn,
      });
      return json.token;
    } catch {
      // Only clear session when the server explicitly rejects the current
      // refresh token with 401. Never clear a newer session from a stale request.
      if (shouldLogout && AppStorage.getRefreshToken() === refreshToken) {
        onUnauthorized?.();
      }
      return null;
    } finally {
      clearTimeout(timeout);
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function getValidAccessToken(): Promise<string | null> {
  const token = AppStorage.getToken();
  const expiresAt = AppStorage.getExpiresAt();
  const isFresh = expiresAt > Date.now() + EXPIRY_BUFFER_MS;
  if (token && isFresh) return token;
  if (!AppStorage.getRefreshToken()) {
    if (token && expiresAt > 0) {
      onUnauthorized?.();
      return null;
    }
    return token;
  }
  return refreshAuthToken();
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>(resolve => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (!Config.apiBaseUrl) {
    throw new ApiError('API_BASE_URL is not configured.', 0);
  }

  const {
    method = 'GET',
    body,
    auth = true,
    signal,
    retries = method === 'GET' ? 1 : 0,
    timeoutMs = Config.requestTimeoutMs,
  } = options;

  const isFormData =
    typeof FormData !== 'undefined' && body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };
  if (body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const hadToken = Boolean(AppStorage.getToken());
    const token = options._retry
      ? AppStorage.getToken()
      : await getValidAccessToken();
    if (signal?.aborted) {
      throw new ApiError('Request cancelled', 0);
    }
    if (!token && hadToken && !options._retry) {
      if (AppStorage.getToken() && AppStorage.getRefreshToken()) {
        throw new ApiError(
          'Unable to refresh session right now. Please try again.',
          503,
        );
      }
      throw new ApiError('Session expired', 401);
    }
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  // Serialize JSON payload once before entering the retry loop.
  const serializedBody =
    body === undefined
      ? undefined
      : isFormData
      ? (body as any)
      : JSON.stringify(body);

  let attempt = 0;

  while (true) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      const res = await nitroFetch(`${Config.apiBaseUrl}${path}`, {
        method,
        headers,
        body: serializedBody,
        signal: controller.signal as any,
      });

      // Reactive single-retry refresh on 401 (like Slate)
      if (res.status === 401 && auth && !options._retry) {
        clearTimeout(timeout);
        signal?.removeEventListener('abort', onExternalAbort);
        const sentAuth = headers.Authorization;
        const storedToken = AppStorage.getToken();
        const freshToken =
          storedToken && sentAuth !== `Bearer ${storedToken}`
            ? storedToken
            : await refreshAuthToken();
        if (signal?.aborted) {
          throw new ApiError('Request cancelled', 0);
        }
        if (freshToken) {
          return apiRequest<T>(path, { ...options, _retry: true });
        }
      }

      if (res.status === 204 || res.status === 205) return undefined as T;

      const text = await res.text();
      let payload: any = null;
      if (text) {
        try {
          payload = JSON.parse(text);
        } catch {
          // Ignore non-JSON bodies (e.g. proxy HTML 502/503 pages) so raw HTML never leaks to UI.
          payload = null;
        }
      }

      if (!res.ok) {
        if (res.status >= 500 && attempt < retries) {
          attempt++;
          clearTimeout(timeout);
          signal?.removeEventListener('abort', onExternalAbort);
          await sleep(500 * attempt, signal);
          if (signal?.aborted) throw new ApiError('Request cancelled', 0);
          continue;
        }
        throw new ApiError(
          payload?.error ?? `Request failed (${res.status})`,
          res.status,
          payload?.issues,
        );
      }

      return payload as T;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      if (signal?.aborted) {
        throw new ApiError('Request cancelled', 0);
      }
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ApiError('Request timed out. Check your connection.', 408);
      }
      if (attempt < retries) {
        attempt++;
        clearTimeout(timeout);
        signal?.removeEventListener('abort', onExternalAbort);
        await sleep(500 * attempt, signal);
        if (signal?.aborted) throw new ApiError('Request cancelled', 0);
        continue;
      }
      throw new ApiError('Unable to reach server. Check your network.', 0);
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', onExternalAbort);
    }
  }
}
