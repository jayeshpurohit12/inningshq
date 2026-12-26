import {
  NativeEventEmitter,
  NativeModules,
  type EmitterSubscription,
} from 'react-native';
import {
  openAppPermissionSettings,
  requestBroadcastMediaPermissions,
} from '../../../utils/permission';
import { LIVE_STREAM_EVENTS, LIVE_STREAM_NATIVE_MODULE } from '../constants';
import type {
  CameraFacing,
  LiveStreamNativeSpec,
  NativeStartStreamConfig,
  PermissionResult,
  StreamErrorEvent,
  StreamStateEvent,
  StreamTelemetry,
} from '../types';
import {
  assertSecureRtmpsUrl,
  isAllowedOverlayUrl,
  sanitizeStreamError,
} from '../utils/security';

export function getNativeModule(): LiveStreamNativeSpec | null {
  const mod = NativeModules[LIVE_STREAM_NATIVE_MODULE];
  return mod ? (mod as LiveStreamNativeSpec) : null;
}

export function isNativeBroadcasterAvailable(): boolean {
  return getNativeModule() !== null;
}

let cachedEmitter: NativeEventEmitter | null = null;
function getEmitter(): NativeEventEmitter | null {
  const mod = getNativeModule();
  if (!mod) return null;
  if (!cachedEmitter) {
    // Native modules on both platforms implement addListener / removeListeners.
    cachedEmitter = new NativeEventEmitter(mod as never);
  }
  return cachedEmitter;
}

function requireModule(): LiveStreamNativeSpec {
  const mod = getNativeModule();
  if (!mod) {
    throw new Error(
      'In-app broadcaster native module is not linked yet. Rebuild Android/iOS after installing native dependencies.',
    );
  }
  return mod;
}

export async function requestBroadcastPermissions(): Promise<PermissionResult> {
  const { camera, microphone, notifications } =
    await requestBroadcastMediaPermissions();
  return { camera, microphone, notifications };
}

export { openAppPermissionSettings as openPermissionSettings };

export const LiveStreamBridge = {
  isAvailable: isNativeBroadcasterAvailable,

  async startPreview(
    overlayUrl: string,
    allowedOverlayOrigin: string,
    width: number,
    height: number,
  ): Promise<boolean> {
    if (!isAllowedOverlayUrl(overlayUrl, allowedOverlayOrigin)) {
      throw new Error('Overlay URL does not match OVERLAY_BASE_URL origin.');
    }
    return requireModule().startPreview(
      overlayUrl,
      allowedOverlayOrigin,
      width,
      height,
    );
  },

  async startStream(config: NativeStartStreamConfig): Promise<boolean> {
    const safeIngest = assertSecureRtmpsUrl(config.ingestUrl);
    if (!isAllowedOverlayUrl(config.overlayUrl, config.allowedOverlayOrigin)) {
      throw new Error('Overlay URL does not match OVERLAY_BASE_URL origin.');
    }
    try {
      return await requireModule().startStream({
        ...config,
        ingestUrl: safeIngest,
      });
    } catch (err) {
      throw new Error(sanitizeStreamError(err, [config.streamKey]));
    }
  },

  async stopStream(): Promise<boolean> {
    const mod = getNativeModule();
    if (!mod) return false;
    return mod.stopStream();
  },

  async switchCamera(): Promise<CameraFacing> {
    return requireModule().switchCamera();
  },

  async setZoom(level: number): Promise<number> {
    return requireModule().setZoom(level);
  },

  async toggleMute(): Promise<boolean> {
    return requireModule().toggleMute();
  },

  async setPaused(paused: boolean): Promise<boolean> {
    return requireModule().setPaused(paused);
  },

  async toggleOverlay(visible: boolean): Promise<boolean> {
    return requireModule().toggleOverlay(visible);
  },

  async reloadOverlay(): Promise<boolean> {
    return requireModule().reloadOverlay();
  },

  async setScreenDimmed(dimmed: boolean, dimLevel: number): Promise<boolean> {
    const mod = getNativeModule();
    if (!mod) return false;
    return mod.setScreenDimmed(dimmed, dimLevel);
  },

  async releaseAll(clearOverlayCache = true): Promise<boolean> {
    const mod = getNativeModule();
    if (!mod) return false;
    return mod.releaseAll(clearOverlayCache);
  },

  onStreamStateChange(
    listener: (event: StreamStateEvent) => void,
  ): EmitterSubscription | null {
    const emitter = getEmitter();
    if (!emitter) return null;
    return emitter.addListener(
      LIVE_STREAM_EVENTS.STATE_CHANGE,
      listener as (...args: readonly unknown[]) => void,
    );
  },

  onTelemetry(
    listener: (event: StreamTelemetry) => void,
  ): EmitterSubscription | null {
    const emitter = getEmitter();
    if (!emitter) return null;
    return emitter.addListener(
      LIVE_STREAM_EVENTS.TELEMETRY,
      listener as (...args: readonly unknown[]) => void,
    );
  },

  onError(
    listener: (event: StreamErrorEvent) => void,
  ): EmitterSubscription | null {
    const emitter = getEmitter();
    if (!emitter) return null;
    return emitter.addListener(
      LIVE_STREAM_EVENTS.ERROR,
      listener as (...args: readonly unknown[]) => void,
    );
  },
};

export default LiveStreamBridge;
