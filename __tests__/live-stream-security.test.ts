import { CreatorMatchesApi } from '../src/apis/creator/matches';
import { ApiError } from '../src/utils/error';
import {
  BackendYouTubeAuthProvider,
  StreamKeyAuthProvider,
  assertSecureRtmpsUrl,
  assertSecureWssUrl,
  buildYouTubeRtmpsUrl,
  deleteStreamKey,
  getAllowedOverlayOrigin,
  isAllowedOverlayUrl,
  isValidStreamKey,
  maskStreamKey,
  readStreamKey,
  redactStreamSecrets,
  sanitizeStreamError,
  saveStreamKey,
  setSecretStoreAdapter,
} from '../src/features/liveStream';
import {
  formatBitrateMbps,
  formatDuration,
  getNetworkLabel,
  getThermalSeverity,
  getThermalWarningText,
} from '../src/features/liveStream/utils/format';

describe('liveStream security & redaction', () => {
  it('redacts RTMPS stream keys, query secrets, bearer tokens, and explicit secrets', () => {
    const raw =
      'Failed push rtmps://a.rtmps.youtube.com/live2/abcd-1234-efgh-5678?token=secretTok99 Bearer eyJhbGciOiJIUzI1NiJ9';
    const redacted = redactStreamSecrets(raw, ['abcd-1234-efgh-5678']);

    expect(redacted).not.toContain('abcd-1234-efgh-5678');
    expect(redacted).not.toContain('secretTok99');
    expect(redacted).not.toContain('eyJhbGciOiJIUzI1NiJ9');
    expect(redacted).toContain('rtmps://a.rtmps.youtube.com/live2/****');
    expect(redacted).toContain('token=****');
    expect(redacted).toContain('Bearer ****');
  });

  it('masks stream keys showing only last 4 characters', () => {
    expect(maskStreamKey('')).toBe('');
    expect(maskStreamKey('abc')).toBe('••••');
    expect(maskStreamKey('abcd-1234-wxyz')).toBe('••••••••••wxyz');
  });

  it('validates stream keys strictly', () => {
    expect(isValidStreamKey('abcd-1234-efgh-5678')).toBe(true);
    expect(isValidStreamKey('short')).toBe(false);
    expect(isValidStreamKey('bad key with spaces')).toBe(false);
    expect(isValidStreamKey('bad/key?x=1')).toBe(false);
  });

  it('enforces TLS RTMPS and WSS URLs', () => {
    expect(assertSecureRtmpsUrl('rtmps://a.rtmps.youtube.com/live2/')).toBe(
      'rtmps://a.rtmps.youtube.com/live2',
    );
    expect(() =>
      assertSecureRtmpsUrl('rtmp://a.rtmp.youtube.com/live2'),
    ).toThrow(/rtmps/i);

    expect(assertSecureWssUrl('wss://ws.inningshq.com/live')).toBe(
      'wss://ws.inningshq.com/live',
    );
    expect(() => assertSecureWssUrl('ws://ws.inningshq.com/live')).toThrow(
      /wss/i,
    );
    expect(assertSecureWssUrl('ws://localhost:8080/ws', true)).toBe(
      'ws://localhost:8080/ws',
    );
  });

  it('builds validated YouTube RTMPS URLs without leaking invalid inputs', () => {
    expect(buildYouTubeRtmpsUrl('abcd-1234-efgh-5678')).toBe(
      'rtmps://a.rtmps.youtube.com/live2/abcd-1234-efgh-5678',
    );
    expect(() => buildYouTubeRtmpsUrl('bad')).toThrow(/invalid/i);
  });

  it('sandboxes overlay URLs strictly to OVERLAY_BASE_URL exact origin', () => {
    const base = 'https://overlay.inningshq.test';
    expect(getAllowedOverlayOrigin(base)).toBe(
      'https://overlay.inningshq.test',
    );
    expect(isAllowedOverlayUrl(`${base}/overlay/42`, base)).toBe(true);
    expect(
      isAllowedOverlayUrl('https://evil.example.com/overlay/42', base),
    ).toBe(false);
    expect(
      isAllowedOverlayUrl('https://overlay.inningshq.test.evil.com', base),
    ).toBe(false);
    expect(isAllowedOverlayUrl('file:///etc/passwd', base)).toBe(false);
    expect(isAllowedOverlayUrl(`${'java'}script:alert(1)`, base)).toBe(false);
  });

  it('sanitizes thrown stream errors', () => {
    const err = new Error(
      'Socket error on rtmps://a.rtmps.youtube.com/live2/my-secret-key-9999',
    );
    expect(sanitizeStreamError(err, ['my-secret-key-9999'])).toBe(
      'Socket error on rtmps://a.rtmps.youtube.com/live2/****',
    );
  });
});

describe('secretStore & StreamKeyAuthProvider', () => {
  it('persists stream keys through react-native-keychain by default', async () => {
    await saveStreamKey('yt-keychain-987654');
    expect(await readStreamKey()).toBe('yt-keychain-987654');
    await deleteStreamKey();
    expect(await readStreamKey()).toBeNull();
  });

  describe('with injected adapter', () => {
    const mem = new Map<string, string>();

    beforeEach(() => {
      mem.clear();
      setSecretStoreAdapter({
        save: async (k, v) => {
          mem.set(k, v);
        },
        read: async k => mem.get(k) ?? null,
        remove: async k => {
          mem.delete(k);
        },
      });
    });

    it('saves, reads, and deletes stream keys through encrypted adapter', async () => {
      await saveStreamKey('abcd-1234-efgh-5678');
      expect(await readStreamKey()).toBe('abcd-1234-efgh-5678');
      await deleteStreamKey();
      expect(await readStreamKey()).toBeNull();
    });

    it('rejects invalid stream keys before persisting', async () => {
      await expect(saveStreamKey('bad key')).rejects.toThrow(/valid/i);
      expect(mem.size).toBe(0);
    });

    it('provides broadcast credentials via YouTubeAuthProvider interface', async () => {
      const provider = new StreamKeyAuthProvider();
      expect(await provider.isConfigured()).toBe(false);
      await saveStreamKey('yt-live-key-123456');
      expect(await provider.isConfigured()).toBe(true);
      const creds = await provider.getCredentials();
      expect(creds).toEqual({
        ingestUrl: 'rtmps://a.rtmps.youtube.com/live2',
        streamKey: 'yt-live-key-123456',
        source: 'stream_key',
      });
      await provider.clearCredentials();
      expect(await provider.isConfigured()).toBe(false);
    });
  });

  describe('BackendYouTubeAuthProvider', () => {
    it('fetches RTMPS credentials from backend and notifies onWatchUrl', async () => {
      const spy = jest
        .spyOn(CreatorMatchesApi, 'createStreamSession')
        .mockResolvedValueOnce({
          ingestUrl: 'rtmps://a.rtmps.youtube.com/live2',
          streamKey: 'backend-issued-key-42',
          watchUrl: 'https://youtube.com/live/AbCdEf12345',
          source: 'youtube_oauth',
          privacyStatus: 'unlisted',
        });
      const onWatchUrl = jest.fn();
      const provider = new BackendYouTubeAuthProvider({
        matchId: 12,
        onWatchUrl,
      });

      const creds = await provider.getCredentials();
      expect(creds).toEqual({
        ingestUrl: 'rtmps://a.rtmps.youtube.com/live2',
        streamKey: 'backend-issued-key-42',
        source: 'youtube_oauth',
      });
      expect(onWatchUrl).toHaveBeenCalledWith(
        'https://youtube.com/live/AbCdEf12345',
      );
      spy.mockRestore();
    });

    it('falls back to local Keychain provider only on HTTP 503', async () => {
      const spy = jest
        .spyOn(CreatorMatchesApi, 'createStreamSession')
        .mockRejectedValueOnce(new ApiError('Not configured', 503));
      const fallback = {
        id: 'stream_key' as const,
        displayName: 'Local',
        isConfigured: async () => true,
        getCredentials: async () => ({
          ingestUrl: 'rtmps://a.rtmps.youtube.com/live2',
          streamKey: 'fallback-key-12345',
          source: 'stream_key' as const,
        }),
        clearCredentials: async () => {},
      };
      const provider = new BackendYouTubeAuthProvider({
        matchId: 12,
        fallback,
      });
      const creds = await provider.getCredentials();
      expect(creds.streamKey).toBe('fallback-key-12345');
      spy.mockRestore();
    });
  });
});

describe('liveStream formatting helpers', () => {
  it('formats duration, bitrate, network, and thermal states', () => {
    expect(formatDuration(3661)).toBe('01:01:01');
    expect(formatDuration(-5)).toBe('00:00:00');
    expect(formatBitrateMbps(2_800_000)).toBe('2.8 Mbps');
    expect(formatBitrateMbps(0)).toBe('0.0 Mbps');
    expect(getNetworkLabel('fair')).toBe('Unstable');
    expect(getThermalSeverity('nominal')).toBe('ok');
    expect(getThermalSeverity('serious')).toBe('warn');
    expect(getThermalSeverity('critical')).toBe('critical');
    expect(getThermalWarningText('nominal')).toBeNull();
    expect(getThermalWarningText('serious')).toMatch(/temperature/i);
  });
});
