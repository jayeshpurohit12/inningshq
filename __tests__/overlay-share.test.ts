import { Share } from 'react-native';
import { buildMatchOverlayUrl, shareMatchOverlay } from '../src/utils/overlay';

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    API_BASE_URL: 'https://inningshq-backend-production.up.railway.app',
    OVERLAY_BASE_URL: 'https://inningshq-overlay-fawn.vercel.app/',
  },
}));

describe('overlay share helper', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('builds a clean overlay URL without trailing slashes', () => {
    expect(buildMatchOverlayUrl(42)).toBe(
      'https://inningshq-overlay-fawn.vercel.app/overlay/42',
    );
    expect(buildMatchOverlayUrl(42, 'https://custom.vercel.app///')).toBe(
      'https://custom.vercel.app/overlay/42',
    );
    expect(buildMatchOverlayUrl(0)).toBeNull();
    expect(buildMatchOverlayUrl(42, '')).toBeNull();
  });

  it('shares the match ID and overlay URL using React Native Share', async () => {
    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction' } as any);

    const ok = await shareMatchOverlay(42, 'Lions vs Tigers');
    expect(ok).toBe(true);
    expect(shareSpy).toHaveBeenCalledWith({
      title: 'Lions vs Tigers — Match #42',
      message:
        'Lions vs Tigers — Match #42\nLive Broadcast Overlay (OBS / PRISM Live):\nhttps://inningshq-overlay-fawn.vercel.app/overlay/42',
      url: 'https://inningshq-overlay-fawn.vercel.app/overlay/42',
    });
  });
});
