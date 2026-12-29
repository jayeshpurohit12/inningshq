import React, { memo, useCallback, useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Trophy } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';

import styles, { SWITCH_THUMB_TRAVEL } from './styles';

interface CreatorRoleSwitchProps {
  checked: boolean;
  onToggle: (next: boolean) => void;
  disabled?: boolean;
}

const TOGGLE_SPRING = {
  damping: 22,
  stiffness: 320,
  mass: 0.7,
  overshootClamping: true,
} as const;

const PRESS_IN_TIMING = {
  duration: 85,
  easing: Easing.out(Easing.quad),
} as const;

const PRESS_OUT_TIMING = {
  duration: 140,
  easing: Easing.out(Easing.cubic),
} as const;

const REDUCED_MOTION_TIMING = {
  duration: 120,
  easing: Easing.linear,
} as const;

/**
 * Pure UI-thread (Reanimated worklet) toggle card for "Become a Creator".
 * Animates only GPU-composited transforms, opacity, and interpolated colors —
 * zero layout properties (`alignSelf`, `left`, `margin`, `borderWidth`) change
 * during the transition, eliminating frame drops on both iOS and Android.
 */
export const CreatorRoleSwitch: React.FC<CreatorRoleSwitchProps> = memo(
  ({ checked, onToggle, disabled = false }) => {
    const reduceMotion = useReducedMotion();
    const progress = useSharedValue(checked ? 1 : 0);
    const pressed = useSharedValue(0);
    const lastCheckedRef = useRef(checked);

    useEffect(() => {
      if (lastCheckedRef.current === checked) return;
      lastCheckedRef.current = checked;
      const target = checked ? 1 : 0;
      progress.value = reduceMotion
        ? withTiming(target, REDUCED_MOTION_TIMING)
        : withSpring(target, TOGGLE_SPRING);
    }, [checked, progress, reduceMotion]);

    useEffect(() => {
      return () => {
        cancelAnimation(progress);
        cancelAnimation(pressed);
      };
    }, [progress, pressed]);

    const handlePressIn = useCallback(() => {
      if (disabled || reduceMotion) return;
      pressed.value = withTiming(1, PRESS_IN_TIMING);
    }, [disabled, pressed, reduceMotion]);

    const handlePressOut = useCallback(() => {
      if (reduceMotion) return;
      pressed.value = withTiming(0, PRESS_OUT_TIMING);
    }, [pressed, reduceMotion]);

    const handlePress = useCallback(() => {
      if (disabled) return;
      const next = !checked;
      const target = next ? 1 : 0;
      lastCheckedRef.current = next;
      // Launch the UI-thread animation immediately before React state commits.
      progress.value = reduceMotion
        ? withTiming(target, REDUCED_MOTION_TIMING)
        : withSpring(target, TOGGLE_SPRING);
      onToggle(next);
    }, [checked, disabled, onToggle, progress, reduceMotion]);

    const cardAnimStyle = useAnimatedStyle(() => ({
      backgroundColor: interpolateColor(
        progress.value,
        [0, 1],
        [Colors.surfaceMuted, Colors.indigoDeep],
      ),
      borderColor: interpolateColor(
        progress.value,
        [0, 1],
        [Colors.border, Colors.lime],
      ),
      transform: [{ scale: interpolate(pressed.value, [0, 1], [1, 0.985]) }],
    }));

    const iconBadgeAnimStyle = useAnimatedStyle(() => ({
      backgroundColor: interpolateColor(
        progress.value,
        [0, 1],
        [Colors.indigoTint, Colors.limeAlpha18],
      ),
      borderColor: interpolateColor(
        progress.value,
        [0, 1],
        [Colors.indigoTint, Colors.limeAlpha45],
      ),
    }));

    const inactiveIconStyle = useAnimatedStyle(() => ({
      opacity: 1 - progress.value,
    }));

    const activeIconStyle = useAnimatedStyle(() => ({
      opacity: progress.value,
    }));

    const titleAnimStyle = useAnimatedStyle(() => ({
      color: interpolateColor(
        progress.value,
        [0, 1],
        [Colors.textPrimary, Colors.textInverse],
      ),
    }));

    const subtitleAnimStyle = useAnimatedStyle(() => ({
      color: interpolateColor(
        progress.value,
        [0, 1],
        [Colors.textSecondary, Colors.whiteAlpha75],
      ),
    }));

    const trackAnimStyle = useAnimatedStyle(() => ({
      backgroundColor: interpolateColor(
        progress.value,
        [0, 1],
        [Colors.borderStrong, Colors.lime],
      ),
    }));

    const thumbAnimStyle = useAnimatedStyle(() => ({
      backgroundColor: interpolateColor(
        progress.value,
        [0, 1],
        [Colors.surface, Colors.indigoDeep],
      ),
      transform: [
        { translateX: progress.value * SWITCH_THUMB_TRAVEL },
        { scale: interpolate(pressed.value, [0, 1], [1, 1.06]) },
      ],
    }));

    return (
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel="Become a Creator"
        accessibilityHint="Turn on to create and score your own tournaments"
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
      >
        <Animated.View style={[styles.creatorCard, cardAnimStyle]}>
          <Animated.View style={[styles.creatorIconBadge, iconBadgeAnimStyle]}>
            <Animated.View style={[styles.creatorIconLayer, inactiveIconStyle]}>
              <Trophy
                size={scale(18)}
                color={Colors.indigo}
                strokeWidth={2.2}
              />
            </Animated.View>
            <Animated.View style={[styles.creatorIconLayer, activeIconStyle]}>
              <Trophy size={scale(18)} color={Colors.lime} strokeWidth={2.2} />
            </Animated.View>
          </Animated.View>

          <View style={styles.creatorCopy}>
            <Animated.Text style={[styles.creatorTitle, titleAnimStyle]}>
              Become a Creator
            </Animated.Text>
            <Animated.Text style={[styles.creatorSubtitle, subtitleAnimStyle]}>
              Create tournaments, manage teams & score live
            </Animated.Text>
          </View>

          <Animated.View style={[styles.switchTrack, trackAnimStyle]}>
            <Animated.View style={[styles.switchThumb, thumbAnimStyle]} />
          </Animated.View>
        </Animated.View>
      </Pressable>
    );
  },
);

CreatorRoleSwitch.displayName = 'CreatorRoleSwitch';

export default CreatorRoleSwitch;
