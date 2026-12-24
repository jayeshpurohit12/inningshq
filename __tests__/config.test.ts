function loadConfig(env: Record<string, string | undefined>, dev = true) {
  const prevDev = (globalThis as any).__DEV__;
  (globalThis as any).__DEV__ = dev;
  let loaded: typeof import('../src/constants/Config').Config;
  jest.isolateModules(() => {
    jest.doMock('react-native-config', () => ({
      __esModule: true,
      default: env,
    }));
    loaded = require('../src/constants/Config').Config;
  });
  (globalThis as any).__DEV__ = prevDev;
  return loaded!;
}

describe('Config env loading', () => {
  it('trims trailing slashes and derives wss URL from https API_BASE_URL', () => {
    const cfg = loadConfig(
      {
        APP_ENV: 'prod',
        API_BASE_URL: 'https://api.inningshq.com///',
        REQUEST_TIMEOUT_MS: '15000',
      },
      false,
    );
    expect(cfg.env).toBe('prod');
    expect(cfg.apiBaseUrl).toBe('https://api.inningshq.com');
    expect(cfg.wsBaseUrl).toBe('wss://api.inningshq.com');
    expect(cfg.requestTimeoutMs).toBe(15_000);
  });

  it('derives ws URL from http API_BASE_URL', () => {
    const cfg = loadConfig({
      API_BASE_URL: 'http://api.inningshq.com/',
    });
    expect(cfg.apiBaseUrl).toBe('http://api.inningshq.com');
    expect(cfg.wsBaseUrl).toBe('ws://api.inningshq.com');
  });

  it('falls back to 12000ms for invalid REQUEST_TIMEOUT_MS', () => {
    const cfg = loadConfig({
      API_BASE_URL: 'https://api.inningshq.com',
      REQUEST_TIMEOUT_MS: 'abc',
    });
    expect(cfg.requestTimeoutMs).toBe(12_000);
  });

  it('trims trailing slashes on OVERLAY_BASE_URL', () => {
    const cfg = loadConfig({
      API_BASE_URL: 'https://inningshq-backend-production.up.railway.app',
      OVERLAY_BASE_URL: 'https://inningshq-overlay-fawn.vercel.app///',
    });
    expect(cfg.overlayBaseUrl).toBe(
      'https://inningshq-overlay-fawn.vercel.app',
    );
  });

  it('returns empty URLs when API_BASE_URL is missing in any env', () => {
    const devCfg = loadConfig({}, true);
    const prodCfg = loadConfig({}, false);
    expect(devCfg.apiBaseUrl).toBe('');
    expect(devCfg.wsBaseUrl).toBe('');
    expect(devCfg.overlayBaseUrl).toBe('');
    expect(prodCfg.apiBaseUrl).toBe('');
    expect(prodCfg.wsBaseUrl).toBe('');
    expect(prodCfg.overlayBaseUrl).toBe('');
  });
});
