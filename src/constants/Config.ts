import Env from 'react-native-config';

type AppEnv = 'dev' | 'staging' | 'prod';

function trimEndSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

function deriveWsUrl(httpUrl: string): string {
  if (!httpUrl) return '';
  return httpUrl.replace(/^http/i, 'ws');
}

function parseTimeout(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1000 || n > 60_000) return fallback;
  return Math.floor(n);
}

function resolveAppEnv(raw: string | undefined): AppEnv {
  if (raw === 'prod' || raw === 'staging' || raw === 'dev') return raw;
  return __DEV__ ? 'dev' : 'prod';
}

const apiBaseUrl = trimEndSlash(Env.API_BASE_URL?.trim() ?? '');
const wsBaseUrl =
  trimEndSlash(Env.WS_BASE_URL?.trim() ?? '') || deriveWsUrl(apiBaseUrl);
const overlayBaseUrl = trimEndSlash(Env.OVERLAY_BASE_URL?.trim() ?? '');

export const Config = {
  env: resolveAppEnv(Env.APP_ENV?.trim()),
  apiBaseUrl,
  wsBaseUrl,
  overlayBaseUrl,
  requestTimeoutMs: parseTimeout(Env.REQUEST_TIMEOUT_MS, 12_000),
} as const;

export default Config;
