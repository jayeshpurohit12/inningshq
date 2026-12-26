import React, { memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Eye,
  EyeOff,
  Mic,
  MicOff,
  Moon,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Square,
  SwitchCamera,
} from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';

interface RailIconButtonProps {
  label: string;
  active?: boolean;
  danger?: boolean;
  onPress: () => void;
  children: React.ReactNode;
}

const RailIconButton = memo(
  ({
    label,
    active = false,
    danger = false,
    onPress,
    children,
  }: RailIconButtonProps) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.railBtn,
        active && styles.railBtnActive,
        danger && styles.railBtnDanger,
        pressed && styles.pressed,
      ]}
    >
      {children}
      <Text
        style={[styles.railLabel, active && styles.railLabelActive]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  ),
);

interface StreamControlsBarProps {
  isLive: boolean;
  isPaused: boolean;
  isMuted: boolean;
  overlayVisible: boolean;
  isDimmed: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onSwitchCamera: () => void;
  onToggleOverlay: () => void;
  onReloadOverlay: () => void;
  onToggleDimLock: () => void;
}

/**
 * Slim vertical utility rail pinned to the left safe edge in landscape.
 * Keeps thumbs within reach while leaving the entire bottom cricket scoreboard
 * overlay 100% unobstructed.
 */
export const StreamControlsBar = memo(
  ({
    isLive,
    isPaused,
    isMuted,
    overlayVisible,
    isDimmed,
    onTogglePause,
    onToggleMute,
    onSwitchCamera,
    onToggleOverlay,
    onReloadOverlay,
    onToggleDimLock,
  }: StreamControlsBarProps) => (
    <View style={styles.rail}>
      {isLive ? (
        <RailIconButton
          label={isPaused ? 'Resume' : 'Pause'}
          active={isPaused}
          onPress={onTogglePause}
        >
          {isPaused ? (
            <Play
              size={scale(15)}
              color={Colors.lime}
              fill={Colors.lime}
            />
          ) : (
            <Pause size={scale(15)} color={Colors.textInverse} />
          )}
        </RailIconButton>
      ) : null}

      <RailIconButton
        label={isMuted ? 'Unmute' : 'Mute'}
        danger={isMuted}
        onPress={onToggleMute}
      >
        {isMuted ? (
          <MicOff size={scale(15)} color={Colors.textInverse} />
        ) : (
          <Mic size={scale(15)} color={Colors.textInverse} />
        )}
      </RailIconButton>

      <RailIconButton label="Flip" onPress={onSwitchCamera}>
        <SwitchCamera size={scale(15)} color={Colors.textInverse} />
      </RailIconButton>

      <RailIconButton
        label={overlayVisible ? 'Overlay' : 'Hidden'}
        active={overlayVisible}
        onPress={onToggleOverlay}
      >
        {overlayVisible ? (
          <Eye size={scale(15)} color={Colors.lime} />
        ) : (
          <EyeOff size={scale(15)} color={Colors.textInverse} />
        )}
      </RailIconButton>

      <RailIconButton label="Reload" onPress={onReloadOverlay}>
        <RefreshCw size={scale(15)} color={Colors.textInverse} />
      </RailIconButton>

      <RailIconButton
        label="Dim Lock"
        active={isDimmed}
        onPress={onToggleDimLock}
      >
        <Moon
          size={scale(15)}
          color={isDimmed ? Colors.lime : Colors.textInverse}
        />
      </RailIconButton>
    </View>
  ),
);

interface GoLiveShutterButtonProps {
  isLive: boolean;
  isBusy: boolean;
  onGoLive: () => void;
  onRequestStop: () => void;
}

/**
 * Iconic circular broadcast shutter button pinned to the right safe edge.
 */
export const GoLiveShutterButton = memo(
  ({ isLive, isBusy, onGoLive, onRequestStop }: GoLiveShutterButtonProps) => (
    <View style={styles.shutterWrap}>
      <Pressable
        testID="go-live-action-btn"
        accessibilityRole="button"
        accessibilityLabel={isLive ? 'Stop live stream' : 'Go live'}
        disabled={isBusy}
        onPress={isLive ? onRequestStop : onGoLive}
        style={({ pressed }) => [
          styles.shutterRing,
          isLive ? styles.shutterRingLive : styles.shutterRingReady,
          pressed && !isBusy && styles.pressed,
          isBusy && styles.busy,
        ]}
      >
        <View
          style={[
            styles.shutterCore,
            isLive ? styles.shutterCoreLive : styles.shutterCoreReady,
          ]}
        >
          {isBusy ? (
            <ActivityIndicator
              size="small"
              color={isLive ? Colors.textInverse : Colors.indigo}
            />
          ) : isLive ? (
            <Square
              size={scale(18)}
              color={Colors.textInverse}
              fill={Colors.textInverse}
            />
          ) : (
            <Radio size={scale(22)} color={Colors.indigo} strokeWidth={2.5} />
          )}
        </View>
      </Pressable>
      <Text style={[styles.shutterLabel, isLive && styles.shutterLabelLive]}>
        {isBusy ? '...' : isLive ? 'Stop' : 'Go Live'}
      </Text>
    </View>
  ),
);

const GLASS_BG = 'rgba(18, 10, 47, 0.72)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.14)';

const styles = StyleSheet.create({
  rail: {
    alignItems: 'center',
    gap: scale(4),
    padding: scale(5),
    borderRadius: scale(20),
    backgroundColor: GLASS_BG,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
  },
  railBtn: {
    width: scale(44),
    paddingVertical: scale(5.5),
    borderRadius: scale(14),
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(1.5),
  },
  railBtnActive: {
    backgroundColor: Colors.limeAlpha18,
  },
  railBtnDanger: {
    backgroundColor: Colors.live,
  },
  railLabel: {
    fontSize: scale(8.5),
    fontWeight: '700',
    color: Colors.whiteAlpha82,
    letterSpacing: 0.1,
  },
  railLabelActive: {
    color: Colors.lime,
  },
  shutterWrap: {
    alignItems: 'center',
    gap: scale(5),
  },
  shutterRing: {
    width: scale(66),
    height: scale(66),
    borderRadius: scale(33),
    borderWidth: 3,
    padding: scale(4),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(18, 10, 47, 0.45)',
  },
  shutterRingReady: {
    borderColor: Colors.limeAlpha45,
  },
  shutterRingLive: {
    borderColor: 'rgba(229, 57, 53, 0.7)',
  },
  shutterCore: {
    width: '100%',
    height: '100%',
    borderRadius: scale(28),
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCoreReady: {
    backgroundColor: Colors.lime,
  },
  shutterCoreLive: {
    backgroundColor: Colors.live,
  },
  shutterLabel: {
    fontSize: scale(10.5),
    fontWeight: '900',
    color: Colors.lime,
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0,0,0,0.65)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  shutterLabelLive: {
    color: Colors.textInverse,
  },
  busy: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.76,
    transform: [{ scale: 0.94 }],
  },
});

export default StreamControlsBar;
