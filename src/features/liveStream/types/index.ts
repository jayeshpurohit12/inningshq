export type StreamState =
  | 'idle'
  | 'previewing'
  | 'connecting'
  | 'live'
  | 'paused'
  | 'reconnecting'
  | 'stopping'
  | 'error';

export type ThermalState =
  | 'nominal'
  | 'fair'
  | 'moderate'
  | 'serious'
  | 'critical'
  | 'shutdown'
  | 'unknown';

export type NetworkHealth = 'excellent' | 'good' | 'fair' | 'poor' | 'offline';

export type VideoPresetId = '720p30' | '1080p30';

export type CameraFacing = 'back' | 'front';

export interface VideoPreset {
  id: VideoPresetId;
  label: string;
  width: number;
  height: number;
  fps: 30;
  /** Target video bitrate in bits per second. */
  videoBitrateBps: number;
  /** Minimum ABR video bitrate in bits per second. */
  minVideoBitrateBps: number;
  /** Audio bitrate in bits per second (AAC). */
  audioBitrateBps: number;
  /** Audio sample rate in Hz. */
  audioSampleRateHz: number;
  /** Keyframe / GOP interval in seconds (YouTube Live recommends 2s). */
  keyframeIntervalSec: number;
  /** True when the preset carries increased thermal / battery load. */
  thermalWarning: boolean;
}

export interface StreamTelemetry {
  bitrateBps: number;
  targetBitrateBps: number;
  fps: number;
  droppedFrames: number;
  thermalState: ThermalState;
  networkHealth: NetworkHealth;
  batteryLevel: number;
  isCharging: boolean;
  overlayVisible: boolean;
  isMuted: boolean;
  cameraFacing: CameraFacing;
  zoomLevel: number;
  width: number;
  height: number;
  timestampMs: number;
}

export interface StreamErrorEvent {
  code: string;
  message: string;
  fatal: boolean;
  timestampMs: number;
}

export interface StreamStateEvent {
  state: StreamState;
  reason?: string;
  timestampMs: number;
}

export interface NativeStartStreamConfig {
  /** Base RTMPS ingest URL (without the stream key). */
  ingestUrl: string;
  /** Secret stream key (passed only to native encoder, never logged). */
  streamKey: string;
  /** Overlay page URL strictly matching OVERLAY_BASE_URL origin. */
  overlayUrl: string;
  /** Allowed exact origin (scheme + host + optional port) for WebView sandboxing. */
  allowedOverlayOrigin: string;
  /** Resolution preset parameters. */
  width: number;
  height: number;
  fps: 30;
  videoBitrateBps: number;
  minVideoBitrateBps: number;
  audioBitrateBps: number;
  audioSampleRateHz: number;
  keyframeIntervalSec: number;
  /** Clear overlay WebView cache/storage on releaseAll(). */
  clearOverlayCacheOnStop: boolean;
  /** Enable adaptive bitrate step-down on congestion. */
  enableAbr: boolean;
}

export interface StartStreamRequest {
  matchId: number;
  overlayUrl: string;
  presetId: VideoPresetId;
  clearOverlayCacheOnStop?: boolean;
}

export interface BroadcastCredentials {
  /** Full base ingest URL without secret (e.g. rtmps://a.rtmps.youtube.com/live2). */
  ingestUrl: string;
  /** Secret stream key. */
  streamKey: string;
  /** Auth source for UI labeling and future OAuth migration. */
  source: 'stream_key' | 'youtube_oauth';
}

export interface YouTubeAuthProvider {
  readonly id: 'stream_key' | 'youtube_oauth';
  readonly displayName: string;
  isConfigured(): Promise<boolean>;
  getCredentials(): Promise<BroadcastCredentials>;
  clearCredentials(): Promise<void>;
}

export interface PermissionResult {
  camera: boolean;
  microphone: boolean;
  notifications: boolean;
}

export interface LiveStreamNativeSpec {
  startPreview(
    overlayUrl: string,
    allowedOrigin: string,
    width: number,
    height: number,
  ): Promise<boolean>;
  startStream(config: NativeStartStreamConfig): Promise<boolean>;
  stopStream(): Promise<boolean>;
  switchCamera(): Promise<CameraFacing>;
  setZoom(level: number): Promise<number>;
  toggleMute(): Promise<boolean>;
  setPaused(paused: boolean): Promise<boolean>;
  toggleOverlay(visible: boolean): Promise<boolean>;
  reloadOverlay(): Promise<boolean>;
  setScreenDimmed(dimmed: boolean, dimLevel: number): Promise<boolean>;
  releaseAll(clearOverlayCache: boolean): Promise<boolean>;
}
