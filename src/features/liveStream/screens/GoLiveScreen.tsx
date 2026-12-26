import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertCircle, X } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type routes from '../../../routes';
import ConfirmStopModal from '../components/ConfirmStopModal';
import DimScreenOverlay from '../components/DimScreenOverlay';
import StreamControlsBar, {
  GoLiveShutterButton,
} from '../components/StreamControlsBar';
import StreamKeySheet from '../components/StreamKeySheet';
import StreamPreviewSurface from '../components/StreamPreviewSurface';
import StreamStatusHud from '../components/StreamStatusHud';
import ZoomControl from '../components/ZoomControl';
import { useLiveStreamController } from '../hooks/useLiveStreamController';
import { useMatchYouTubeLink } from '../hooks/useMatchYouTubeLink';
import { useStreamKey } from '../hooks/useStreamKey';

export type GoLiveScreenProps = NativeStackScreenProps<
  AppStackParamList,
  typeof routes.GO_LIVE
>;

/**
 * Watermark-free landscape 16:9 YouTube Live broadcaster screen.
 * Uses notch-safe left/right edge rails so the bottom cricket scoreboard
 * overlay remains 100% unobstructed.
 */
export const GoLiveScreen: React.FC<GoLiveScreenProps> = ({
  route,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const { matchId, cupId } = route.params;

  const streamKey = useStreamKey();
  const youtubeLink = useMatchYouTubeLink(matchId, cupId);
  const controller = useLiveStreamController({ matchId, cupId });

  const { isLive, handleRequestStop } = controller;

  const handleBack = React.useCallback(() => {
    if (isLive) {
      handleRequestStop();
      return;
    }
    navigation.goBack();
  }, [isLive, handleRequestStop, navigation]);

  const leftRailStyle = React.useMemo(
    () => [
      styles.leftRail,
      { left: Math.max(insets.left + scale(10), scale(14)) },
    ],
    [insets.left],
  );

  const rightRailStyle = React.useMemo(
    () => [
      styles.rightRail,
      { right: Math.max(insets.right + scale(12), scale(16)) },
    ],
    [insets.right],
  );

  const zoomAnchorStyle = React.useMemo(
    () => [
      styles.zoomAnchor,
      { top: Math.max(insets.top + scale(48), scale(52)) },
    ],
    [insets.top],
  );

  const errorBannerStyle = React.useMemo(
    () => [
      styles.errorBanner,
      { bottom: Math.max(insets.bottom + scale(12), scale(16)) },
    ],
    [insets.bottom],
  );

  return (
    <View style={styles.root}>
      <StreamPreviewSurface
        overlayUrl={controller.overlayUrl}
        zoomLevel={controller.zoomLevel}
        showGuides={!controller.isLive}
        onZoomChange={controller.handleZoomChange}
      />

      <StreamStatusHud
        streamState={controller.streamState}
        telemetry={controller.telemetry}
        presetLabel={controller.preset.label}
        insetTop={insets.top}
        insetLeft={insets.left}
        insetRight={insets.right}
        onBack={handleBack}
        onOpenSetup={controller.handleOpenSetup}
      />

      <View pointerEvents="box-none" style={zoomAnchorStyle}>
        <ZoomControl
          zoomLevel={controller.zoomLevel}
          onZoomChange={controller.handleZoomChange}
        />
      </View>

      <View pointerEvents="box-none" style={leftRailStyle}>
        <StreamControlsBar
          isLive={controller.isLive}
          isPaused={controller.isPaused}
          isMuted={controller.isMuted}
          overlayVisible={controller.overlayVisible}
          isDimmed={controller.isDimmed}
          onTogglePause={controller.handleTogglePause}
          onToggleMute={controller.handleToggleMute}
          onSwitchCamera={controller.handleSwitchCamera}
          onToggleOverlay={controller.handleToggleOverlay}
          onReloadOverlay={controller.handleReloadOverlay}
          onToggleDimLock={controller.handleToggleDimLock}
        />
      </View>

      {controller.isPaused ? (
        <View pointerEvents="box-none" style={styles.pausedBannerWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Resume live stream"
            onPress={controller.handleTogglePause}
            style={styles.pausedBanner}
          >
            <Text style={styles.pausedBannerText}>
              Stream paused · YouTube stays live · Tap to resume
            </Text>
          </Pressable>
        </View>
      ) : null}

      <View pointerEvents="box-none" style={rightRailStyle}>
        <GoLiveShutterButton
          isLive={controller.isLive}
          isBusy={controller.isBusy}
          onGoLive={controller.handleGoLive}
          onRequestStop={controller.handleRequestStop}
        />
      </View>

      {controller.errorMessage ? (
        <View style={errorBannerStyle}>
          <AlertCircle size={scale(14)} color={Colors.textInverse} />
          <Text style={styles.errorText} numberOfLines={2}>
            {controller.errorMessage}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss error"
            hitSlop={8}
            onPress={controller.clearError}
          >
            <X size={scale(14)} color={Colors.textInverse} />
          </Pressable>
        </View>
      ) : null}

      <StreamKeySheet
        visible={controller.setupSheetOpen}
        isLive={controller.isLive}
        hasSavedKey={streamKey.hasKey}
        maskedKey={streamKey.maskedKey}
        keyError={streamKey.error}
        savedWatchUrl={youtubeLink.savedWatchUrl}
        watchUrlError={youtubeLink.error}
        presetId={controller.presetId}
        onSelectPreset={controller.setPresetId}
        onSaveKey={streamKey.saveKey}
        onClearKey={streamKey.clearKey}
        onSaveWatchUrl={youtubeLink.saveWatchUrl}
        onClose={controller.handleCloseSetup}
      />

      <ConfirmStopModal
        visible={controller.confirmStopOpen}
        onCancel={controller.handleCancelStop}
        onConfirm={controller.handleConfirmStop}
      />

      <DimScreenOverlay
        visible={controller.isDimmed}
        isLive={controller.isLive}
        onUnlock={controller.handleToggleDimLock}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.black,
    justifyContent: 'center',
  },
  zoomAnchor: {
    position: 'absolute',
    alignSelf: 'center',
  },
  leftRail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  rightRail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  errorBanner: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    maxWidth: '68%',
    paddingHorizontal: scale(12),
    paddingVertical: scale(7),
    borderRadius: 999,
    backgroundColor: 'rgba(18, 10, 47, 0.88)',
    borderWidth: 1,
    borderColor: Colors.live,
  },
  errorText: {
    flex: 1,
    color: Colors.textInverse,
    fontSize: scale(11),
    fontWeight: '700',
  },
  pausedBannerWrap: {
    position: 'absolute',
    bottom: scale(12),
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pausedBanner: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(9),
    borderRadius: 999,
    backgroundColor: 'rgba(18, 10, 47, 0.88)',
    borderWidth: 1,
    borderColor: Colors.warning,
  },
  pausedBannerText: {
    color: Colors.textInverse,
    fontSize: scale(11.5),
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});

export default GoLiveScreen;
