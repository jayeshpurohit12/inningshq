import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { DeviceEventEmitter, NativeModules } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { requestMultiple } from 'react-native-permissions';
import DeviceInfo from 'react-native-device-info';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';
import RNOrientationDirector, {
  Orientation,
} from 'react-native-orientation-director';
import { GoLiveScreen } from '../src/features/liveStream';
import { hasTelemetryChanged } from '../src/features/liveStream/hooks/useLiveStreamController';
import { LIVE_STREAM_EVENTS } from '../src/features/liveStream/constants';
import type { StreamTelemetry } from '../src/features/liveStream/types';

const BASE_TELEMETRY: StreamTelemetry = {
  bitrateBps: 2_800_000,
  targetBitrateBps: 2_800_000,
  fps: 30,
  droppedFrames: 0,
  thermalState: 'nominal',
  networkHealth: 'excellent',
  batteryLevel: 85,
  isCharging: false,
  overlayVisible: true,
  isMuted: false,
  cameraFacing: 'back',
  zoomLevel: 1.0,
  width: 1280,
  height: 720,
  timestampMs: 1000,
};

describe('hasTelemetryChanged (re-render guard)', () => {
  it('ignores tiny jitter and timestamp-only ticks', () => {
    expect(
      hasTelemetryChanged(BASE_TELEMETRY, {
        ...BASE_TELEMETRY,
        bitrateBps: 2_820_000,
        fps: 29.8,
        timestampMs: 3000,
      }),
    ).toBe(false);
  });

  it('detects meaningful HUD changes', () => {
    expect(
      hasTelemetryChanged(BASE_TELEMETRY, {
        ...BASE_TELEMETRY,
        thermalState: 'serious',
      }),
    ).toBe(true);
    expect(
      hasTelemetryChanged(BASE_TELEMETRY, {
        ...BASE_TELEMETRY,
        bitrateBps: 1_800_000,
      }),
    ).toBe(true);
    expect(
      hasTelemetryChanged(BASE_TELEMETRY, {
        ...BASE_TELEMETRY,
        batteryLevel: 84,
      }),
    ).toBe(true);
  });
});

describe('GoLiveScreen', () => {
  const mockReleaseAll = jest.fn(() => Promise.resolve(true));
  const mockSetScreenDimmed = jest.fn(() => Promise.resolve(true));
  const mockStartPreview = jest.fn(() => Promise.resolve(true));
  const mockSetZoom = jest.fn((v: number) => Promise.resolve(v));

  beforeEach(() => {
    jest.clearAllMocks();
    NativeModules.InningsHQLiveStream = {
      startPreview: mockStartPreview,
      startStream: jest.fn(() => Promise.resolve(true)),
      stopStream: jest.fn(() => Promise.resolve(true)),
      switchCamera: jest.fn(() => Promise.resolve('front')),
      setZoom: mockSetZoom,
      toggleMute: jest.fn(() => Promise.resolve(true)),
      toggleOverlay: jest.fn((v: boolean) => Promise.resolve(v)),
      reloadOverlay: jest.fn(() => Promise.resolve(true)),
      setScreenDimmed: mockSetScreenDimmed,
      releaseAll: mockReleaseAll,
      addListener: jest.fn(),
      removeListeners: jest.fn(),
    };
  });

  afterEach(() => {
    delete NativeModules.InningsHQLiveStream;
  });

  it('activates keep-awake, locks landscape via orientation-director, renders thermal banner, and cleans up on unmount', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    const navigation = { goBack: jest.fn() } as never;
    const route = { params: { matchId: 7, cupId: 2 } } as never;

    await act(async () => {
      const qc = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={qc}>
          <GoLiveScreen navigation={navigation} route={route} />
        </QueryClientProvider>,
      );
    });

    const initialJson = JSON.stringify(renderer.toJSON());
    expect(initialJson).toContain('720p · 30 fps');
    expect(initialJson).toContain('Go Live');
    expect(initialJson).toContain('Dim Lock');
    expect(useKeepAwake).toHaveBeenCalled();
    expect(requestMultiple).toHaveBeenCalled();
    expect(DeviceInfo.getPowerState).toHaveBeenCalled();
    expect(RNOrientationDirector.lockTo).toHaveBeenCalledWith(
      Orientation.landscape,
    );
    expect(renderer.root.findByProps({ testID: 'zoom-slider' })).toBeTruthy();

    // Emit serious thermal state event and confirm warning banner appears
    await act(async () => {
      DeviceEventEmitter.emit(LIVE_STREAM_EVENTS.TELEMETRY, {
        ...BASE_TELEMETRY,
        thermalState: 'serious',
      });
    });

    const warningBanner = renderer.root.findByProps({
      testID: 'thermal-warning-banner',
    });
    expect(warningBanner).toBeTruthy();

    await act(async () => {
      renderer.unmount();
    });

    expect(mockSetScreenDimmed).toHaveBeenCalledWith(false, 1.0);
    expect(mockReleaseAll).toHaveBeenCalledWith(true);
    expect(RNOrientationDirector.unlock).toHaveBeenCalledTimes(1);
  });

  it('deduplicates zoom bridge calls when rounded level is unchanged', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    const navigation = { goBack: jest.fn() } as never;
    const route = { params: { matchId: 7, cupId: 2 } } as never;

    await act(async () => {
      const qc = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={qc}>
          <GoLiveScreen navigation={navigation} route={route} />
        </QueryClientProvider>,
      );
    });

    const zoomInBtn = renderer.root.findByProps({
      accessibilityLabel: 'Zoom in',
    });

    await act(async () => {
      zoomInBtn.props.onPress();
    });
    expect(mockSetZoom).toHaveBeenCalledTimes(1);
    expect(mockSetZoom).toHaveBeenCalledWith(1.5);

    // Zooming out from 1.5 -> 1.0 works once; tapping again at floor (1.0) skips bridge
    const zoomOutBtn = renderer.root.findByProps({
      accessibilityLabel: 'Zoom out',
    });
    await act(async () => {
      zoomOutBtn.props.onPress();
      zoomOutBtn.props.onPress();
    });
    expect(mockSetZoom).toHaveBeenCalledTimes(2);
    expect(mockSetZoom).toHaveBeenLastCalledWith(1.0);

    await act(async () => {
      renderer.unmount();
    });
  });
});
