import React, { memo, useMemo, useRef } from 'react';
import {
  StyleSheet,
  Text,
  UIManager,
  View,
  requireNativeComponent,
  type ViewStyle,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';
import { ShieldCheck, Video } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import {
  LIVE_STREAM_PREVIEW_VIEW,
  MAX_ZOOM_LEVEL,
  MIN_ZOOM_LEVEL,
} from '../constants';

interface NativePreviewProps {
  style?: ViewStyle;
}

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

interface StreamPreviewSurfaceProps {
  overlayUrl: string | null;
  zoomLevel: number;
  showGuides?: boolean;
  onZoomChange: (level: number) => void;
}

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

const GUIDE_LEN = scale(20);
const GUIDE_THICK = 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    aspectRatio: 16 / 9,
    maxHeight: '100%',
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: Colors.black,
    overflow: 'hidden',
  },
  fallback: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(84),
    gap: scale(8),
    overflow: 'hidden',
  },
  guidesWrap: {
    position: 'absolute',
    top: scale(12),
    bottom: scale(12),
    left: scale(12),
    right: scale(12),
  },
  corner: {
    position: 'absolute',
    width: GUIDE_LEN,
    height: GUIDE_LEN,
    borderColor: Colors.limeAlpha45,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: GUIDE_THICK,
    borderLeftWidth: GUIDE_THICK,
    borderTopLeftRadius: scale(4),
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: GUIDE_THICK,
    borderRightWidth: GUIDE_THICK,
    borderTopRightRadius: scale(4),
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: GUIDE_THICK,
    borderLeftWidth: GUIDE_THICK,
    borderBottomLeftRadius: scale(4),
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: GUIDE_THICK,
    borderRightWidth: GUIDE_THICK,
    borderBottomRightRadius: scale(4),
  },
  studioIconRing: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(32),
    backgroundColor: Colors.limeAlpha14,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scale(2),
  },
  studioIconInner: {
    width: scale(46),
    height: scale(46),
    borderRadius: scale(23),
    backgroundColor: Colors.indigoDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackTitle: {
    fontSize: scale(15),
    fontWeight: '900',
    color: Colors.textInverse,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  fallbackSub: {
    fontSize: scale(11),
    fontWeight: '500',
    color: Colors.whiteAlpha70,
    textAlign: 'center',
    lineHeight: scale(15.5),
    maxWidth: scale(360),
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: scale(5),
    borderRadius: 999,
    backgroundColor: Colors.whiteAlpha08,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
    marginTop: scale(4),
  },
  fallbackMeta: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.lime,
    letterSpacing: 0.4,
  },
});

export default StreamPreviewSurface;
