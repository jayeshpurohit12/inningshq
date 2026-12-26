import type { VideoPreset, VideoPresetId } from '../types';

/** Official YouTube Live primary RTMPS ingest endpoint (TLS required). */
export const YOUTUBE_RTMPS_INGEST_URL = 'rtmps://a.rtmps.youtube.com/live2';

/** Storage key used inside hardware-backed Android Keystore / iOS Keychain. */
export const STREAM_KEY_SECRET_ALIAS = 'inningshq.youtube.stream_key';

/** Telemetry emission throttle interval (never emit per video frame). */
export const TELEMETRY_INTERVAL_MS = 2_000;

/** Screen brightness used when tripod Battery Saver / Dim Lock is enabled. */
export const BATTERY_SAVER_BRIGHTNESS = 0.05;

/** Allowed zoom range (normalized slider bounds; native clamps to hardware limits). */
export const MIN_ZOOM_LEVEL = 1.0;
export const MAX_ZOOM_LEVEL = 4.0;
export const ZOOM_STEP = 0.5;

/**
 * ABR bitrate ladder in bps (YouTube Live H.264 30fps recommended fallback steps).
 * Native controllers step down on congestion or thermal pressure.
 */
export const ABR_LADDER_720P_BPS = [2_800_000, 1_800_000, 1_000_000] as const;
export const ABR_LADDER_1080P_BPS = [
  4_500_000, 3_000_000, 1_800_000, 1_000_000,
] as const;

/**
 * Thermal-safe default is 720p @ 30fps for 2–3 hour outdoor cricket matches.
 * 60fps is intentionally excluded to prevent sustained thermal throttling.
 */
export const DEFAULT_VIDEO_PRESET_ID: VideoPresetId = '720p30';

export const VIDEO_PRESETS: Record<VideoPresetId, VideoPreset> = {
  '720p30': {
    id: '720p30',
    label: '720p · 30 fps',
    width: 1280,
    height: 720,
    fps: 30,
    videoBitrateBps: 2_800_000,
    minVideoBitrateBps: 1_000_000,
    audioBitrateBps: 128_000,
    audioSampleRateHz: 44_100,
    keyframeIntervalSec: 1,
    thermalWarning: false,
  },
  '1080p30': {
    id: '1080p30',
    label: '1080p · 30 fps',
    width: 1920,
    height: 1080,
    fps: 30,
    videoBitrateBps: 4_500_000,
    minVideoBitrateBps: 1_000_000,
    audioBitrateBps: 128_000,
    audioSampleRateHz: 44_100,
    keyframeIntervalSec: 1,
    thermalWarning: true,
  },
} as const;

export const LIVE_STREAM_EVENTS = {
  STATE_CHANGE: 'InningsHQLiveStreamStateChange',
  TELEMETRY: 'InningsHQLiveStreamTelemetry',
  ERROR: 'InningsHQLiveStreamError',
} as const;

export const LIVE_STREAM_NATIVE_MODULE = 'InningsHQLiveStream';
export const LIVE_STREAM_PREVIEW_VIEW = 'InningsHQLiveStreamPreview';
