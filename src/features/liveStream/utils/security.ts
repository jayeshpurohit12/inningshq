import { YOUTUBE_RTMPS_INGEST_URL } from '../constants';

const RTMPS_LIVE_PATH_REGEX = /(rtmps?:\/\/[^/\s]+\/[^/\s]+\/)([^\s?#]+)/gi;
const QUERY_SECRET_REGEX =
  /([?&](?:token|access_token|auth|key|stream_key|streamKey|sig|signature)=)([^&\s]+)/gi;
const BEARER_REGEX = /(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi;

function parseOrigin(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  const match = trimmed.match(/^(https?):\/\/([^/?#]+)/i);
  if (!match) return null;
  return `${match[1].toLowerCase()}://${match[2].toLowerCase()}`;
}

/**
 * Redacts stream keys, bearer tokens, and query auth secrets from any log line
 * or error string before it reaches JS console, native logs, or crash reports.
 */
export function redactStreamSecrets(
  input: string,
  extraSecrets: readonly string[] = [],
): string {
  let out = input
    .replace(RTMPS_LIVE_PATH_REGEX, '$1****')
    .replace(QUERY_SECRET_REGEX, '$1****')
    .replace(BEARER_REGEX, '$1****');

  for (const secret of extraSecrets) {
    const clean = secret.trim();
    if (clean.length >= 4) {
      out = out.split(clean).join('****');
    }
  }
  return out;
}

/** Masks a stream key for UI preview while keeping only the last 4 chars. */
export function maskStreamKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 4) return '••••';
  return `${'•'.repeat(Math.min(12, trimmed.length - 4))}${trimmed.slice(-4)}`;
}

/** Basic validation for YouTube stream keys (no whitespace, no URL injection). */
export function isValidStreamKey(key: string): boolean {
  const trimmed = key.trim();
  if (trimmed.length < 8 || trimmed.length > 128) return false;
  if (/\s/.test(trimmed)) return false;
  return /^[A-Za-z0-9_-]+$/.test(trimmed);
}

/**
 * Ensures the ingest endpoint uses TLS (`rtmps://`). Non-TLS `rtmp://` is rejected.
 */
export function assertSecureRtmpsUrl(ingestUrl: string): string {
  const trimmed = ingestUrl.trim().replace(/\/+$/, '');
  if (!trimmed.toLowerCase().startsWith('rtmps://')) {
    throw new Error(
      'Insecure RTMP URL rejected. Only rtmps:// (TLS) is allowed.',
    );
  }
  return trimmed;
}

/**
 * Ensures WebSocket endpoints use TLS (`wss://`) in production.
 * Allows `ws://` only for explicit local development builds when flagged.
 */
export function assertSecureWssUrl(
  wsUrl: string,
  allowInsecureLocal = false,
): string {
  const trimmed = wsUrl.trim().replace(/\/+$/, '');
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('wss://')) return trimmed;
  if (
    allowInsecureLocal &&
    (lower.startsWith('ws://localhost') ||
      lower.startsWith('ws://127.0.0.1') ||
      lower.startsWith('ws://10.0.2.2'))
  ) {
    return trimmed;
  }
  throw new Error(
    'Insecure WebSocket URL rejected. Only wss:// (TLS) is allowed.',
  );
}

/** Builds a validated YouTube RTMPS URL (only pass to native encoder; never log). */
export function buildYouTubeRtmpsUrl(
  streamKey: string,
  baseUrl: string = YOUTUBE_RTMPS_INGEST_URL,
): string {
  const secureBase = assertSecureRtmpsUrl(baseUrl);
  const cleanKey = streamKey.trim();
  if (!isValidStreamKey(cleanKey)) {
    throw new Error('Invalid YouTube stream key format.');
  }
  return `${secureBase}/${cleanKey}`;
}

/**
 * Extracts and validates the exact allowed origin (`scheme://host[:port]`) for
 * sandboxing the overlay WebView/WKWebView.
 */
export function getAllowedOverlayOrigin(overlayBaseUrl: string): string | null {
  const origin = parseOrigin(overlayBaseUrl);
  if (!origin) return null;
  // Require HTTPS for overlay endpoints in production builds.
  if (!origin.startsWith('https://') && !isLocalDevOrigin(origin)) {
    return null;
  }
  return origin;
}

function isLocalDevOrigin(origin: string): boolean {
  return (
    __DEV__ &&
    (origin.startsWith('http://localhost') ||
      origin.startsWith('http://127.0.0.1') ||
      origin.startsWith('http://10.0.2.2'))
  );
}

/**
 * Verifies a candidate overlay URL strictly matches `OVERLAY_BASE_URL`'s exact
 * origin (blocks open redirects, file://, javascript:, data:, and external hosts).
 */
export function isAllowedOverlayUrl(
  candidateUrl: string,
  overlayBaseUrl: string,
): boolean {
  const allowedOrigin = getAllowedOverlayOrigin(overlayBaseUrl);
  if (!allowedOrigin) return false;
  const candidateOrigin = parseOrigin(candidateUrl);
  if (!candidateOrigin) return false;
  return candidateOrigin === allowedOrigin;
}

/** Strips sensitive secrets from any thrown Error or string message. */
export function sanitizeStreamError(
  err: unknown,
  extraSecrets: readonly string[] = [],
  fallback = 'Streaming error occurred. Please check your connection and try again.',
): string {
  if (typeof err === 'string' && err.trim()) {
    return redactStreamSecrets(err.trim(), extraSecrets);
  }
  if (err instanceof Error && err.message) {
    return redactStreamSecrets(err.message, extraSecrets);
  }
  return fallback;
}
