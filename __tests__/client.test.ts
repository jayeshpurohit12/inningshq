import { fetch as nitroFetch } from 'react-native-nitro-fetch';
import {
  apiRequest,
  refreshAuthToken,
  setUnauthorizedHandler,
} from '../src/apis/common/client';
import { AppStorage } from '../src/storage';

const mockFetch = nitroFetch as jest.MockedFunction<typeof nitroFetch>;

function mockRes(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => (body === null ? '' : JSON.stringify(body)),
  } as any;
}

describe('nitro-fetch client & rotating refresh token flow', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    AppStorage.clearAuth();
    setUnauthorizedHandler(null);
  });

  it('coalesces parallel expired-token requests into a single refresh call', async () => {
    AppStorage.setSession({
      token: 'old_access',
      refreshToken: 'old_refresh',
      expiresIn: -10, // Already expired -> triggers proactive refresh
    });

    mockFetch.mockImplementation(async (url: any) => {
      if (String(url).endsWith('/v1/auth/refresh')) {
        await new Promise<void>(r => setTimeout(() => r(), 20));
        return mockRes(200, {
          token: 'new_access',
          refreshToken: 'new_refresh',
          expiresIn: 900,
        });
      }
      return mockRes(200, { ok: true });
    });

    const results = await Promise.all([
      apiRequest('/v1/me'),
      apiRequest('/v1/cups'),
      apiRequest('/v1/matches/live'),
      apiRequest('/v1/matches/1'),
      apiRequest('/v1/cups/1/stats'),
      apiRequest('/v1/me/stats'),
    ]);

    expect(results).toHaveLength(6);
    const refreshCalls = mockFetch.mock.calls.filter(([url]) =>
      String(url).endsWith('/v1/auth/refresh'),
    );
    expect(refreshCalls).toHaveLength(1);
    expect(AppStorage.getToken()).toBe('new_access');
    expect(AppStorage.getRefreshToken()).toBe('new_refresh');
    // Every one of the 6 waiting requests must receive the fresh token
    const apiCalls = mockFetch.mock.calls.filter(
      ([url]) => !String(url).endsWith('/v1/auth/refresh'),
    );
    expect(apiCalls).toHaveLength(6);
    for (const [, opts] of apiCalls as Array<[string, any]>) {
      expect(opts.headers.Authorization).toBe('Bearer new_access');
    }
  });

  it('retries once after reactive 401 refresh', async () => {
    AppStorage.setSession({
      token: 'stale_access',
      refreshToken: 'valid_refresh',
      expiresIn: 900,
    });

    mockFetch.mockImplementation(async (url: any, opts: any) => {
      if (String(url).endsWith('/v1/auth/refresh')) {
        return mockRes(200, {
          token: 'fresh_access',
          refreshToken: 'fresh_refresh',
          expiresIn: 900,
        });
      }
      if (opts?.headers?.Authorization === 'Bearer stale_access') {
        return mockRes(401, { error: 'Sign in required' });
      }
      return mockRes(200, { profile: { name: 'Aarav' } });
    });

    const data = await apiRequest<{ profile: { name: string } }>('/v1/me');
    expect(data.profile.name).toBe('Aarav');
    expect(AppStorage.getToken()).toBe('fresh_access');
  });

  it('triggers global sign-out when refresh fails', async () => {
    const onLogout = jest.fn();
    setUnauthorizedHandler(onLogout);
    AppStorage.setSession({
      token: 'expired',
      refreshToken: 'revoked_refresh',
      expiresIn: -10,
    });
    mockFetch.mockResolvedValueOnce(mockRes(401, { error: 'Invalid refresh' }));

    await expect(apiRequest('/v1/me')).rejects.toThrow();
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('aborts retry backoff immediately when external signal cancels', async () => {
    const controller = new AbortController();
    mockFetch.mockResolvedValueOnce(mockRes(503, { error: 'Unavailable' }));

    const pending = apiRequest('/v1/cups', {
      auth: false,
      retries: 1,
      signal: controller.signal,
    });
    // Wait a tick for the 503 response to enter backoff sleep, then abort.
    await new Promise<void>(r => setTimeout(() => r(), 10));
    const t0 = Date.now();
    controller.abort();

    await expect(pending).rejects.toThrow('Request cancelled');
    expect(Date.now() - t0).toBeLessThan(200);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('sends FormData directly without Content-Type: application/json', async () => {
    AppStorage.setSession({
      token: 'valid_access',
      refreshToken: 'valid_refresh',
      expiresIn: 900,
    });
    const form = new FormData();
    form.append('name', 'Aarav');
    mockFetch.mockResolvedValueOnce(
      mockRes(200, { name: 'Aarav', avatar: null }),
    );

    await apiRequest('/v1/me', { method: 'PATCH', body: form });

    const [, opts] = mockFetch.mock.calls[0] as [string, any];
    expect(opts.body).toBe(form);
    expect(opts.headers['Content-Type']).toBeUndefined();
    expect(opts.headers.Authorization).toBe('Bearer valid_access');
  });

  it('bails out immediately without a doomed request when expired and no refresh token exists', async () => {
    const onLogout = jest.fn();
    setUnauthorizedHandler(onLogout);
    AppStorage.setSession({
      token: 'expired_only',
      refreshToken: '',
      expiresIn: -10,
    });

    await expect(apiRequest('/v1/me')).rejects.toThrow('Session expired');
    expect(onLogout).toHaveBeenCalledTimes(1);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('serializes JSON payload once before entering retry loop', async () => {
    const stringifySpy = jest.spyOn(JSON, 'stringify');
    mockFetch
      .mockResolvedValueOnce(mockRes(503, { error: 'Busy' }))
      .mockResolvedValueOnce(mockRes(200, { ok: true }));

    await apiRequest('/v1/test', {
      method: 'POST',
      auth: false,
      retries: 1,
      body: { a: 1, b: 2 },
    });

    const payloadCalls = stringifySpy.mock.calls.filter(
      ([arg]) => typeof arg === 'object' && arg !== null && 'a' in arg,
    );
    expect(payloadCalls).toHaveLength(1);
    expect(mockFetch).toHaveBeenCalledTimes(2);
    stringifySpy.mockRestore();
  });

  it('preserves session and does not log out on transient network error or 5xx during refresh', async () => {
    const onLogout = jest.fn();
    setUnauthorizedHandler(onLogout);
    AppStorage.setSession({
      token: 'expired',
      refreshToken: 'valid_refresh',
      expiresIn: -10,
    });

    mockFetch.mockRejectedValueOnce(new Error('Network request failed'));
    await expect(apiRequest('/v1/me')).rejects.toThrow();
    expect(onLogout).not.toHaveBeenCalled();
    expect(AppStorage.getRefreshToken()).toBe('valid_refresh');

    mockFetch.mockResolvedValueOnce(mockRes(503, { error: 'Server busy' }));
    await expect(apiRequest('/v1/me')).rejects.toThrow();
    expect(onLogout).not.toHaveBeenCalled();
    expect(AppStorage.getRefreshToken()).toBe('valid_refresh');
  });

  it('preserves session when refresh returns 400, 403, or malformed 200 payload', async () => {
    const onLogout = jest.fn();
    setUnauthorizedHandler(onLogout);
    AppStorage.setSession({
      token: 'expired',
      refreshToken: 'valid_refresh',
      expiresIn: -10,
    });

    mockFetch.mockResolvedValueOnce(mockRes(400, { error: 'Bad request' }));
    await expect(apiRequest('/v1/me')).rejects.toThrow();
    expect(onLogout).not.toHaveBeenCalled();

    mockFetch.mockResolvedValueOnce(mockRes(403, { error: 'Forbidden' }));
    await expect(apiRequest('/v1/me')).rejects.toThrow();
    expect(onLogout).not.toHaveBeenCalled();

    mockFetch.mockResolvedValueOnce(mockRes(200, { token: 'incomplete' }));
    await expect(apiRequest('/v1/me')).rejects.toThrow();
    expect(onLogout).not.toHaveBeenCalled();
    expect(AppStorage.getRefreshToken()).toBe('valid_refresh');
  });

  it('reuses the same X-Refresh-Id across transient failures and clears it after success', async () => {
    const onLogout = jest.fn();
    setUnauthorizedHandler(onLogout);
    AppStorage.setSession({
      token: 'old_access',
      refreshToken: 'old_refresh',
      expiresIn: -10,
    });

    const sentIds: string[] = [];
    let attempt = 0;
    mockFetch.mockImplementation(async (url: any, opts: any) => {
      if (String(url).endsWith('/v1/auth/refresh')) {
        attempt++;
        sentIds.push(opts?.headers?.['X-Refresh-Id']);
        if (attempt === 1) {
          const err = new Error('Timed out');
          err.name = 'AbortError';
          throw err;
        }
        return mockRes(200, {
          token: 'new_access',
          refreshToken: 'new_refresh',
          expiresIn: 900,
        });
      }
      return mockRes(200, { ok: true });
    });

    await expect(apiRequest('/v1/me')).rejects.toThrow();
    expect(onLogout).not.toHaveBeenCalled();
    const res = await apiRequest<{ ok: boolean }>('/v1/me');
    expect(res).toEqual({ ok: true });
    expect(sentIds).toHaveLength(2);
    expect(sentIds[0]).toMatch(/^[a-f0-9]{32}$/);
    expect(sentIds[1]).toBe(sentIds[0]);
    expect(AppStorage.getPendingRefreshId()).toBeNull();
    expect(AppStorage.getRefreshToken()).toBe('new_refresh');
  });

  it('does not clear or overwrite a new session when a stale refresh finishes late', async () => {
    const onLogout = jest.fn();
    setUnauthorizedHandler(onLogout);

    // Case 1: stale 401 must not log out the newer session
    AppStorage.setSession({
      token: 'old_access',
      refreshToken: 'old_refresh',
      expiresIn: -10,
    });
    let resolve401!: (val: any) => void;
    mockFetch.mockImplementationOnce(
      () => new Promise(resolve => (resolve401 = resolve)),
    );
    const stale401 = refreshAuthToken();
    AppStorage.setSession({
      token: 'new_access',
      refreshToken: 'new_refresh',
      expiresIn: 900,
    });
    resolve401(mockRes(401, { error: 'Expired' }));
    await stale401;
    expect(onLogout).not.toHaveBeenCalled();
    expect(AppStorage.getToken()).toBe('new_access');

    // Case 2: stale 200 must not overwrite the newer session
    AppStorage.setSession({
      token: 'old_access_2',
      refreshToken: 'old_refresh_2',
      expiresIn: -10,
    });
    let resolve200!: (val: any) => void;
    mockFetch.mockImplementationOnce(
      () => new Promise(resolve => (resolve200 = resolve)),
    );
    const stale200 = refreshAuthToken();
    AppStorage.setSession({
      token: 'newest_access',
      refreshToken: 'newest_refresh',
      expiresIn: 900,
    });
    resolve200(
      mockRes(200, {
        token: 'stale_new_access',
        refreshToken: 'stale_new_refresh',
        expiresIn: 900,
      }),
    );
    const staleResult = await stale200;
    expect(staleResult).toBeNull();
    expect(AppStorage.getToken()).toBe('newest_access');
    expect(AppStorage.getRefreshToken()).toBe('newest_refresh');
  });

  it('reuses a newly refreshed token across staggered parallel 401s without double rotating', async () => {
    AppStorage.setSession({
      token: 'old_access',
      refreshToken: 'old_refresh',
      expiresIn: 900,
    });

    mockFetch.mockImplementation(async (url: any, opts: any) => {
      if (String(url).endsWith('/v1/auth/refresh')) {
        return mockRes(200, {
          token: 'fresh_access',
          refreshToken: 'fresh_refresh',
          expiresIn: 900,
        });
      }
      if (opts?.headers?.Authorization === 'Bearer old_access') {
        if (String(url).endsWith('/v1/slow')) {
          await new Promise<void>(r => setTimeout(() => r(), 30));
        }
        return mockRes(401, { error: 'Expired' });
      }
      return mockRes(200, { ok: true });
    });

    const [fast, slow] = await Promise.all([
      apiRequest('/v1/fast'),
      apiRequest('/v1/slow'),
    ]);

    expect(fast).toEqual({ ok: true });
    expect(slow).toEqual({ ok: true });
    const refreshCalls = mockFetch.mock.calls.filter(([url]) =>
      String(url).endsWith('/v1/auth/refresh'),
    );
    expect(refreshCalls).toHaveLength(1);
  });
});
