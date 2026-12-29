import React, { memo } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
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
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

import type {
  GoLiveShutterButtonProps,
  RailIconButtonProps,
  StreamControlsBarProps,
} from './interfaces';
import styles from './styles';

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
            <Play size={scale(15)} color={Colors.lime} fill={Colors.lime} />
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

export default StreamControlsBar;
