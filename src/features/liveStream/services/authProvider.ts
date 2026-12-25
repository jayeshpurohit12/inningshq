import { CreatorMatchesApi } from '../../../apis/creator/matches';
import { ApiError } from '../../../utils/error';
import { YOUTUBE_RTMPS_INGEST_URL } from '../constants';
import type { BroadcastCredentials, YouTubeAuthProvider } from '../types';
import { assertSecureRtmpsUrl, isValidStreamKey } from '../utils/security';
import { deleteStreamKey, readStreamKey } from './secretStore';

/**
 * Local fallback auth provider: reads a user-supplied YouTube Stream Key from
 * `react-native-keychain` and pairs it with YouTube's TLS RTMPS ingest URL.
 */
export class StreamKeyAuthProvider implements YouTubeAuthProvider {
  readonly id = 'stream_key' as const;
  readonly displayName = 'YouTube Stream Key';
  private readonly ingestUrl: string;

  constructor(ingestUrl: string = YOUTUBE_RTMPS_INGEST_URL) {
    this.ingestUrl = assertSecureRtmpsUrl(ingestUrl);
  }

  async isConfigured(): Promise<boolean> {
    const key = await readStreamKey();
    return Boolean(key && isValidStreamKey(key));
  }

  async getCredentials(): Promise<BroadcastCredentials> {
    const streamKey = await readStreamKey();
    if (!streamKey || !isValidStreamKey(streamKey)) {
      throw new Error(
        'No valid YouTube stream key configured. Tap Stream Setup to enter your key.',
      );
    }
    return {
      ingestUrl: this.ingestUrl,
      streamKey,
      source: 'stream_key',
    };
  }

  async clearCredentials(): Promise<void> {
    await deleteStreamKey();
  }
}

export interface BackendYouTubeAuthOptions {
  matchId: number;
  fallback?: YouTubeAuthProvider;
  onWatchUrl?: (watchUrl: string) => void;
}

/**
 * Production auth provider: requests RTMPS ingest credentials from the
 * authenticated backend (`POST /v1/matches/:id/stream-session`).
 *
 * Zero secrets are stored in `.env`, the app binary, AsyncStorage, or MMKV.
 * Credentials are held only in memory during the broadcast and cleared on stop.
 * Falls back to `StreamKeyAuthProvider` (Keychain) only when the backend
 * reports 503 (not configured yet).
 */
export class BackendYouTubeAuthProvider implements YouTubeAuthProvider {
  readonly id = 'youtube_oauth' as const;
  readonly displayName = 'InningsHQ Live Broadcast';
  private readonly matchId: number;
  private readonly fallback?: YouTubeAuthProvider;
  private readonly onWatchUrl?: (watchUrl: string) => void;

  constructor({ matchId, fallback, onWatchUrl }: BackendYouTubeAuthOptions) {
    this.matchId = matchId;
    this.fallback = fallback;
    this.onWatchUrl = onWatchUrl;
  }

  async isConfigured(): Promise<boolean> {
    return true;
  }

  async getCredentials(): Promise<BroadcastCredentials> {
    try {
      const session = await CreatorMatchesApi.createStreamSession(this.matchId);
      const ingestUrl = assertSecureRtmpsUrl(session.ingestUrl);
      if (!isValidStreamKey(session.streamKey)) {
        throw new Error('Server returned an invalid stream key format.');
      }
      if (session.watchUrl) {
        this.onWatchUrl?.(session.watchUrl);
      }
      return {
        ingestUrl,
        streamKey: session.streamKey,
        source:
          session.source === 'youtube_oauth' ? 'youtube_oauth' : 'stream_key',
      };
    } catch (err) {
      if (
        err instanceof ApiError &&
        err.status === 503 &&
        this.fallback &&
        (await this.fallback.isConfigured())
      ) {
        return this.fallback.getCredentials();
      }
      throw err;
    }
  }

  async clearCredentials(): Promise<void> {
    // Backend-issued keys are never persisted locally.
  }
}

export const defaultYouTubeAuthProvider = new StreamKeyAuthProvider();
