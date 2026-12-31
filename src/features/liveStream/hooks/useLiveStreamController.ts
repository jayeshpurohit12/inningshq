import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';
import DeviceInfo from 'react-native-device-info';
import RNOrientationDirector, {
  Orientation,
} from 'react-native-orientation-director';
import Config from '../../../constants/Config';
import { buildMatchOverlayUrl } from '../../../utils/overlay';
import {
  BATTERY_SAVER_BRIGHTNESS,
  DEFAULT_VIDEO_PRESET_ID,
  MAX_ZOOM_LEVEL,
  MIN_ZOOM_LEVEL,
  VIDEO_PRESETS,
} from '../constants';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from '../../../hooks/useTournamentQueries';
import {
  BackendYouTubeAuthProvider,
  defaultYouTubeAuthProvider,
} from '../services/authProvider';
import {
  LiveStreamBridge,
  requestBroadcastPermissions,
} from '../services/liveStreamBridge';
import type {
  CameraFacing,
  StreamState,
  StreamTelemetry,
  VideoPresetId,
  YouTubeAuthProvider,
} from '../types';
import {
  getAllowedOverlayOrigin,
  isAllowedOverlayUrl,
  sanitizeStreamError,
} from '../utils/security';

const INITIAL_TELEMETRY: StreamTelemetry = {
  bitrateBps: 0,
  targetBitrateBps: VIDEO_PRESETS[DEFAULT_VIDEO_PRESET_ID].videoBitrateBps,
  fps: 0,
  droppedFrames: 0,
  thermalState: 'nominal',
  networkHealth: 'good',
  batteryLevel: 100,
  isCharging: false,
  overlayVisible: true,
  isMuted: false,
  cameraFacing: 'back',
  zoomLevel: MIN_ZOOM_LEVEL,
  width: VIDEO_PRESETS[DEFAULT_VIDEO_PRESET_ID].width,
  height: VIDEO_PRESETS[DEFAULT_VIDEO_PRESET_ID].height,
  timestampMs: 0,
};

/** Skips re-rendering when a 2s telemetry tick has no visible HUD changes. */
export function hasTelemetryChanged(
  prev: StreamTelemetry,
  next: StreamTelemetry,
): boolean {
  return (
    Math.round(prev.bitrateBps / 100_000) !==
    Math.round(next.bitrateBps / 100_000) ||
    Math.round(prev.fps) !== Math.round(next.fps) ||
    prev.thermalState !== next.thermalState ||
    prev.networkHealth !== next.networkHealth ||
    Math.round(prev.batteryLevel) !== Math.round(next.batteryLevel) ||
    prev.isCharging !== next.isCharging ||
    prev.overlayVisible !== next.overlayVisible ||
    prev.isMuted !== next.isMuted ||
    prev.cameraFacing !== next.cameraFacing
  );
}

export interface UseLiveStreamControllerOptions {
  matchId: number;
  cupId?: number;
  authProvider?: YouTubeAuthProvider;
}

export function useLiveStreamController({
  matchId,
  cupId,
  authProvider,
}: UseLiveStreamControllerOptions) {
  const queryClient = useQueryClient();
  const activeAuthProvider = useMemo(
    () =>
      authProvider ??
      new BackendYouTubeAuthProvider({
        matchId,
        fallback: defaultYouTubeAuthProvider,
        onWatchUrl: watchUrl => {
          queryClient.setQueryData(
            QueryKeys.match(matchId),
            (prev: Record<string, unknown> | undefined) =>
              prev ? { ...prev, video: watchUrl } : prev,
          );
          queryClient.invalidateQueries({ queryKey: QueryKeys.liveMatches });
          if (cupId) {
            queryClient.invalidateQueries({ queryKey: QueryKeys.cup(cupId) });
          }
        },
      }),
    [authProvider, cupId, matchId, queryClient],
  );
  // Ref-counted native keep-awake (no manual FLAG_KEEP_SCREEN_ON / isIdleTimerDisabled).
  useKeepAwake();

  const [streamState, setStreamState] = useState<StreamState>('idle');
  const [telemetry, setTelemetry] =
    useState<StreamTelemetry>(INITIAL_TELEMETRY);
  const [presetId, setPresetId] = useState<VideoPresetId>(
    DEFAULT_VIDEO_PRESET_ID,
  );
  const [isMuted, setIsMuted] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('back');
  const [zoomLevel, setZoomLevel] = useState(MIN_ZOOM_LEVEL);
  const [isDimmed, setIsDimmed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmStopOpen, setConfirmStopOpen] = useState(false);
  const [setupSheetOpen, setSetupSheetOpen] = useState(false);
  const [permissionsReady, setPermissionsReady] = useState(false);

  const releasedRef = useRef(false);
  const isMountedRef = useRef(true);
  const isDimmedRef = useRef(false);
  const isPausedRef = useRef(false);
  const overlayVisibleRef = useRef(true);
  const zoomLevelRef = useRef(MIN_ZOOM_LEVEL);

  const overlayUrl = useMemo(
    () => buildMatchOverlayUrl(matchId, Config.overlayBaseUrl),
    [matchId],
  );
  const allowedOverlayOrigin = useMemo(
    () => getAllowedOverlayOrigin(Config.overlayBaseUrl),
    [],
  );
  const preset = VIDEO_PRESETS[presetId];
  const isLive =
    streamState === 'live' ||
    streamState === 'reconnecting' ||
    streamState === 'paused';
  const isPaused = streamState === 'paused';
  const isBusy = streamState === 'connecting' || streamState === 'stopping';
  const nativeAvailable = LiveStreamBridge.isAvailable();

  const releaseMediaOnly = useCallback(async () => {
    if (releasedRef.current) return;
    releasedRef.current = true;
    try {
      await LiveStreamBridge.setScreenDimmed(false, 1.0);
    } catch {
      // ignore during teardown
    }
    try {
      await LiveStreamBridge.releaseAll(true);
    } catch {
      // ignore during teardown
    }
  }, []);

  const releaseAllSafe = useCallback(async () => {
    await releaseMediaOnly();
    try {
      RNOrientationDirector.unlock();
    } catch {
      // ignore during teardown
    }
  }, [releaseMediaOnly]);

  // Poll battery via react-native-device-info (no manual native battery code).
  useEffect(() => {
    let active = true;
    const pollPowerState = async () => {
      try {
        const power = await DeviceInfo.getPowerState();
        if (!active || !isMountedRef.current) return;
        const pct =
          typeof power.batteryLevel === 'number' && power.batteryLevel >= 0
            ? Math.round(power.batteryLevel * 100)
            : 100;
        const charging =
          power.batteryState === 'charging' || power.batteryState === 'full';
        setTelemetry(prev =>
          Math.round(prev.batteryLevel) === pct && prev.isCharging === charging
            ? prev
            : { ...prev, batteryLevel: pct, isCharging: charging },
        );
      } catch {
        // ignore if unsupported in simulator/test
      }
    };
    pollPowerState();
    const powerTimer = setInterval(pollPowerState, 30_000);
    return () => {
      active = false;
      clearInterval(powerTimer);
    };
  }, []);

  // Subscribe to throttled native events, lock landscape via orientation-director,
  // request permissions, and guarantee deterministic releaseAll() on unmount.
  useEffect(() => {
    isMountedRef.current = true;
    releasedRef.current = false;

    const stateSub = LiveStreamBridge.onStreamStateChange(event => {
      if (!isMountedRef.current) return;
      setStreamState(prev => (prev === event.state ? prev : event.state));
      if (event.state === 'error' && event.reason) {
        setErrorMessage(sanitizeStreamError(event.reason));
      }
    });

    const telemetrySub = LiveStreamBridge.onTelemetry(event => {
      if (!isMountedRef.current) return;
      // Preserve batteryLevel/isCharging sourced from react-native-device-info.
      setTelemetry(prev => {
        const merged: StreamTelemetry = {
          ...event,
          batteryLevel: prev.batteryLevel,
          isCharging: prev.isCharging,
        };
        return hasTelemetryChanged(prev, merged) ? merged : prev;
      });
      setIsMuted(prev => (prev === event.isMuted ? prev : event.isMuted));
      setOverlayVisible(prev => {
        overlayVisibleRef.current = event.overlayVisible;
        return prev === event.overlayVisible ? prev : event.overlayVisible;
      });
      setCameraFacing(prev =>
        prev === event.cameraFacing ? prev : event.cameraFacing,
      );
    });

    const errorSub = LiveStreamBridge.onError(event => {
      if (!isMountedRef.current) return;
      setErrorMessage(sanitizeStreamError(event.message));
      if (event.fatal) {
        setStreamState(prev => (prev === 'error' ? prev : 'error'));
        // Stop only the RTMPS broadcast on fatal stream errors so the camera
        // preview stays visible instead of flashing black; full releaseAll()
        // still runs deterministically when leaving GoLiveScreen.
        LiveStreamBridge.stopStream().catch(() => { });
      }
    });

    const init = async () => {
      try {
        RNOrientationDirector.lockTo(Orientation.landscape);
      } catch {
        // ignore if unsupported on host device
      }
      if (!nativeAvailable) return;
      const perms = await requestBroadcastPermissions();
      if (!isMountedRef.current) return;
      if (!perms.camera || !perms.microphone) {
        setErrorMessage(
          'Camera and Microphone permissions are required to broadcast live.',
        );
        return;
      }
      setPermissionsReady(true);
      if (overlayUrl && allowedOverlayOrigin) {
        try {
          await LiveStreamBridge.startPreview(
            overlayUrl,
            allowedOverlayOrigin,
            preset.width,
            preset.height,
          );
          if (isMountedRef.current) {
            setStreamState('previewing');
          }
        } catch (err) {
          if (isMountedRef.current) {
            setErrorMessage(sanitizeStreamError(err));
          }
        }
      }
    };
    init();

    // Restore dim level when returning to foreground while Battery Saver Lock is active.
    const appStateSub = AppState.addEventListener(
      'change',
      (next: AppStateStatus) => {
        if (next === 'active' && isDimmedRef.current) {
          LiveStreamBridge.setScreenDimmed(
            true,
            BATTERY_SAVER_BRIGHTNESS,
          ).catch(() => { });
        }
      },
    );

    return () => {
      isMountedRef.current = false;
      stateSub?.remove();
      telemetrySub?.remove();
      errorSub?.remove();
      appStateSub.remove();
      releaseAllSafe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoLive = useCallback(async () => {
    setErrorMessage(null);
    if (!nativeAvailable) {
      setErrorMessage(
        'Native broadcaster module not linked. Run pod install / Gradle sync and rebuild.',
      );
      return;
    }
    if (!overlayUrl || !allowedOverlayOrigin) {
      setErrorMessage(
        'OVERLAY_BASE_URL is missing or insecure. Set a valid https:// URL in .env.',
      );
      return;
    }
    if (!isAllowedOverlayUrl(overlayUrl, Config.overlayBaseUrl)) {
      setErrorMessage('Overlay URL origin does not match OVERLAY_BASE_URL.');
      return;
    }

    const configured = await activeAuthProvider.isConfigured();
    if (!configured) {
      setSetupSheetOpen(true);
      return;
    }

    try {
      setStreamState('connecting');
      const creds = await activeAuthProvider.getCredentials();
      releasedRef.current = false;
      await LiveStreamBridge.startStream({
        ingestUrl: creds.ingestUrl,
        streamKey: creds.streamKey,
        overlayUrl,
        allowedOverlayOrigin,
        width: preset.width,
        height: preset.height,
        fps: preset.fps,
        videoBitrateBps: preset.videoBitrateBps,
        minVideoBitrateBps: preset.minVideoBitrateBps,
        audioBitrateBps: preset.audioBitrateBps,
        audioSampleRateHz: preset.audioSampleRateHz,
        keyframeIntervalSec: preset.keyframeIntervalSec,
        clearOverlayCacheOnStop: true,
        enableAbr: true,
      });
      // Stay in 'connecting' until native emits 'live' after RTMPS handshake succeeds.
    } catch (err) {
      if (isMountedRef.current) {
        setStreamState('previewing');
        setErrorMessage(sanitizeStreamError(err));
      }
    }
  }, [
    activeAuthProvider,
    allowedOverlayOrigin,
    nativeAvailable,
    overlayUrl,
    preset,
  ]);

  const handleRequestStop = useCallback(() => {
    setConfirmStopOpen(true);
  }, []);

  const handleCancelStop = useCallback(() => {
    setConfirmStopOpen(false);
  }, []);

  const handleOpenSetup = useCallback(() => {
    setSetupSheetOpen(true);
  }, []);

  const handleCloseSetup = useCallback(() => {
    setSetupSheetOpen(false);
  }, []);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const handleConfirmStop = useCallback(async () => {
    setConfirmStopOpen(false);
    setStreamState('stopping');
    isPausedRef.current = false;
    try {
      await LiveStreamBridge.setScreenDimmed(false, 1.0);
      isDimmedRef.current = false;
      setIsDimmed(false);
      await LiveStreamBridge.stopStream();
      if (isMountedRef.current) {
        setStreamState('previewing');
      }
    } catch (err) {
      if (isMountedRef.current) {
        setErrorMessage(sanitizeStreamError(err));
        setStreamState('error');
      }
    }
  }, []);

  const handleToggleMute = useCallback(async () => {
    if (!nativeAvailable) {
      setIsMuted(prev => !prev);
      return;
    }
    try {
      const muted = await LiveStreamBridge.toggleMute();
      setIsMuted(prev => (prev === muted ? prev : muted));
    } catch (err) {
      setErrorMessage(sanitizeStreamError(err));
    }
  }, [nativeAvailable]);

  const handleTogglePause = useCallback(async () => {
    if (!isLive) return;
    const prev = isPausedRef.current;
    const next = !prev;
    isPausedRef.current = next;
    setStreamState(next ? 'paused' : 'live');
    if (!nativeAvailable) return;
    try {
      const applied = await LiveStreamBridge.setPaused(next);
      isPausedRef.current = applied;
      if (isMountedRef.current) {
        setStreamState(applied ? 'paused' : 'live');
      }
    } catch (err) {
      isPausedRef.current = prev;
      if (isMountedRef.current) {
        setStreamState(prev ? 'paused' : 'live');
        setErrorMessage(sanitizeStreamError(err));
      }
    }
  }, [isLive, nativeAvailable]);

  const handleSwitchCamera = useCallback(async () => {
    if (!nativeAvailable) {
      setCameraFacing(prev => (prev === 'back' ? 'front' : 'back'));
      return;
    }
    try {
      const next = await LiveStreamBridge.switchCamera();
      setCameraFacing(prev => (prev === next ? prev : next));
    } catch (err) {
      setErrorMessage(sanitizeStreamError(err));
    }
  }, [nativeAvailable]);

  const handleZoomChange = useCallback(
    async (rawLevel: number) => {
      const clamped = Math.min(
        MAX_ZOOM_LEVEL,
        Math.max(MIN_ZOOM_LEVEL, Math.round(rawLevel * 10) / 10),
      );
      if (clamped === zoomLevelRef.current) return;
      zoomLevelRef.current = clamped;
      setZoomLevel(clamped);
      if (!nativeAvailable) return;
      try {
        const applied = await LiveStreamBridge.setZoom(clamped);
        if (applied !== zoomLevelRef.current) {
          zoomLevelRef.current = applied;
          setZoomLevel(applied);
        }
      } catch (err) {
        setErrorMessage(sanitizeStreamError(err));
      }
    },
    [nativeAvailable],
  );

  const handleToggleOverlay = useCallback(async () => {
    const prev = overlayVisibleRef.current;
    const next = !prev;
    overlayVisibleRef.current = next;
    setOverlayVisible(next);
    if (!nativeAvailable) return;
    try {
      const applied = await LiveStreamBridge.toggleOverlay(next);
      if (isMountedRef.current && applied !== next) {
        overlayVisibleRef.current = applied;
        setOverlayVisible(applied);
      }
    } catch (err) {
      if (isMountedRef.current) {
        overlayVisibleRef.current = prev;
        setOverlayVisible(prev);
        setErrorMessage(sanitizeStreamError(err));
      }
    }
  }, [nativeAvailable]);

  const handleReloadOverlay = useCallback(async () => {
    if (!nativeAvailable) return;
    try {
      await LiveStreamBridge.reloadOverlay();
    } catch (err) {
      setErrorMessage(sanitizeStreamError(err));
    }
  }, [nativeAvailable]);

  const handleToggleDimLock = useCallback(async () => {
    const next = !isDimmedRef.current;
    isDimmedRef.current = next;
    setIsDimmed(next);
    await LiveStreamBridge.setScreenDimmed(
      next,
      next ? BATTERY_SAVER_BRIGHTNESS : 1.0,
    );
  }, []);

  return {
    streamState,
    telemetry,
    presetId,
    setPresetId,
    preset,
    overlayUrl,
    isLive,
    isPaused,
    isBusy,
    isMuted,
    overlayVisible,
    cameraFacing,
    zoomLevel,
    isDimmed,
    errorMessage,
    clearError,
    confirmStopOpen,
    setupSheetOpen,
    permissionsReady,
    nativeAvailable,
    handleGoLive,
    handleRequestStop,
    handleCancelStop,
    handleConfirmStop,
    handleOpenSetup,
    handleCloseSetup,
    handleToggleMute,
    handleTogglePause,
    handleSwitchCamera,
    handleZoomChange,
    handleToggleOverlay,
    handleReloadOverlay,
    handleToggleDimLock,
    releaseAll: releaseAllSafe,
  };
}
