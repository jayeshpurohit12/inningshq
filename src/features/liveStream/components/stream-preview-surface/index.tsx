import React, { memo, useMemo, useRef } from 'react';
import { StyleSheet, Text, UIManager, View, requireNativeComponent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';
import { ShieldCheck, Video } from 'lucide-react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';
import {
  LIVE_STREAM_PREVIEW_VIEW,
  MAX_ZOOM_LEVEL,
  MIN_ZOOM_LEVEL,
} from '../../constants';

import type { NativePreviewProps, StreamPreviewSurfaceProps } from './interfaces';
import styles from './styles';

const hasNativeView =
  typeof UIManager.getViewManagerConfig === 'function' &&
  Boolean(UIManager.getViewManagerConfig(LIVE_STREAM_PREVIEW_VIEW));

const NativeLiveStreamPreview = hasNativeView
  ? requireNativeComponent<NativePreviewProps>(LIVE_STREAM_PREVIEW_VIEW)
  : null;

const GRADIENT_COLORS = [Colors.indigoDeep, Colors.indigo, Colors.indigoMid];

const ViewfinderGuides = memo(() => (
  <View pointerEvents="none" style={styles.guidesWrap}>
    <View style={[styles.corner, styles.cornerTL]} />
    <View style={[styles.corner, styles.cornerTR]} />
    <View style={[styles.corner, styles.cornerBL]} />
    <View style={[styles.corner, styles.cornerBR]} />
  </View>
));

/**
 * Full-frame 16:9 native camera + composited WebView preview.
 * Uses `react-native-gesture-handler` `Gesture.Pinch()` with refs so the
 * gesture object is created once and never triggers extra re-renders on zoom.
 */
export const StreamPreviewSurface = memo(
  ({
    overlayUrl,
    zoomLevel,
    showGuides = true,
    onZoomChange,
  }: StreamPreviewSurfaceProps) => {
    const currentZoomRef = useRef(zoomLevel);
    currentZoomRef.current = zoomLevel;
    const startZoomRef = useRef(zoomLevel);
    const onZoomChangeRef = useRef(onZoomChange);
    onZoomChangeRef.current = onZoomChange;

    const pinchGesture = useMemo(
      () =>
        Gesture.Pinch()
          .runOnJS(true)
          .onBegin(() => {
            startZoomRef.current = currentZoomRef.current;
          })
          .onUpdate(evt => {
            const raw = startZoomRef.current * evt.scale;
            const clamped = Math.min(
              MAX_ZOOM_LEVEL,
              Math.max(MIN_ZOOM_LEVEL, Math.round(raw * 10) / 10),
            );
            if (clamped !== currentZoomRef.current) {
              currentZoomRef.current = clamped;
              onZoomChangeRef.current(clamped);
            }
          }),
      [],
    );

    if (!NativeLiveStreamPreview) {
      return (
        <View style={styles.fallback} testID="live-stream-preview-fallback">
          <LinearGradient
            colors={GRADIENT_COLORS}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {showGuides ? <ViewfinderGuides /> : null}
          <View style={styles.studioIconRing}>
            <View style={styles.studioIconInner}>
              <Video size={scale(24)} color={Colors.lime} strokeWidth={2.2} />
            </View>
          </View>
          <Text style={styles.fallbackTitle}>16:9 Broadcast Viewfinder</Text>
          <Text style={styles.fallbackSub}>
            Rebuild Android (RootEncoder) or iOS (HaishinKit) to start hardware
            camera preview & transparent scoreboard compositing.
          </Text>
          <View style={styles.metaPill}>
            <ShieldCheck size={scale(12)} color={Colors.lime} />
            <Text style={styles.fallbackMeta} numberOfLines={1}>
              {overlayUrl
                ? 'Hardware H.264 · RTMPS · Origin Locked'
                : 'Hardware H.264 · RTMPS · Set OVERLAY_BASE_URL'}
            </Text>
          </View>
        </View>
      );
    }

    return (
      <GestureDetector gesture={pinchGesture}>
        <View style={styles.container} testID="live-stream-preview-surface">
          <NativeLiveStreamPreview style={StyleSheet.absoluteFill} />
          {showGuides ? <ViewfinderGuides /> : null}
        </View>
      </GestureDetector>
    );
  },
);

export default StreamPreviewSurface;
