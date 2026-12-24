import type { OverlayState } from '../../../types/api';

export interface LiveBroadcastStats {
  strikerLabel?: string;
  partnerLabel?: string;
  bowlerLabel?: string;
  chaseLabel?: string;
}

export interface BroadcastOverlayProps {
  overlay?: OverlayState;
  videoUrl: string | null;
  connectionStatus: 'connecting' | 'live' | 'reconnecting' | 'offline';
  liveStats?: LiveBroadcastStats;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export interface YouTubePlayerProps {
  videoId: string;
  onEmbedError: (code?: number) => void;
}
