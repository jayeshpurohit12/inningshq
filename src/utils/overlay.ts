import { Alert, Share } from 'react-native';
import Config from '../constants/Config';

export function buildMatchOverlayUrl(
  matchId: number,
  baseUrl: string = Config.overlayBaseUrl,
): string | null {
  const clean = baseUrl.trim().replace(/\/+$/, '');
  if (!clean) return null;
  if (!Number.isSafeInteger(matchId) || matchId < 1) return null;
  return `${clean}/overlay/${matchId}`;
}

export async function shareMatchOverlay(
  matchId: number,
  label?: string,
): Promise<boolean> {
  const url = buildMatchOverlayUrl(matchId);
  const heading = label ? `${label} — Match #${matchId}` : `Match #${matchId}`;
  const message = url
    ? `${heading}\nLive Broadcast Overlay (OBS / PRISM Live):\n${url}`
    : `${heading}\n(Set OVERLAY_BASE_URL in app .env to generate the full streaming overlay URL.)`;

  try {
    await Share.share({
      title: heading,
      message,
      ...(url ? { url } : {}),
    });
    return true;
  } catch {
    Alert.alert(heading, message);
    return false;
  }
}
