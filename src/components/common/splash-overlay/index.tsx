import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import styles from './styles';
import type { SplashOverlayProps } from './interfaces';
import Images from '../../../assets/Images';

const DEFAULT_DURATION_MS = 2320;
const DEFAULT_MAX_WAIT_MS = 4000;
const FADE_OUT_MS = 220;

export const SplashOverlay = memo(
  ({
    durationMs = DEFAULT_DURATION_MS,
    maxWaitMs = DEFAULT_MAX_WAIT_MS,
  }: SplashOverlayProps) => {
    const [visible, setVisible] = useState(true);
    const mountedRef = useRef(true);
    const finishedRef = useRef(false);
    const mountTimeRef = useRef(Date.now());
    const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const opacity = useSharedValue(1);

    const clearTimers = useCallback(() => {
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    }, []);

    const dismissNow = useCallback(() => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearTimers();
      cancelAnimation(opacity);
      if (mountedRef.current) setVisible(false);
    }, [clearTimers, opacity]);

    const scheduleDismiss = useCallback(
      (delayMs: number) => {
        if (finishedRef.current) return;
        clearTimers();
        const safeDelay = Math.max(0, delayMs);
        const fadeStart = Math.max(0, safeDelay - FADE_OUT_MS);
        fadeTimerRef.current = setTimeout(() => {
          fadeTimerRef.current = null;
          opacity.value = withTiming(0, {
            duration: Math.min(FADE_OUT_MS, safeDelay),
          });
        }, fadeStart);
        hideTimerRef.current = setTimeout(dismissNow, safeDelay);
      },
      [clearTimers, dismissNow, opacity],
    );

    useEffect(() => {
      mountedRef.current = true;
      mountTimeRef.current = Date.now();
      let active = true;

      AccessibilityInfo.isReduceMotionEnabled()
        .then(enabled => {
          if (active && enabled) dismissNow();
        })
        .catch(() => {});

      scheduleDismiss(maxWaitMs);

      return () => {
        active = false;
        mountedRef.current = false;
        clearTimers();
        cancelAnimation(opacity);
      };
    }, [clearTimers, dismissNow, maxWaitMs, opacity, scheduleDismiss]);

    const handleLoad = useCallback(() => {
      const elapsed = Date.now() - mountTimeRef.current;
      const remainingCap = maxWaitMs - elapsed;
      if (remainingCap <= 0) {
        dismissNow();
        return;
      }

      scheduleDismiss(Math.min(durationMs, remainingCap));
    }, [dismissNow, durationMs, maxWaitMs, scheduleDismiss]);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
    }));

    if (!visible) return null;

    return (
      <Animated.View style={[styles.container, animatedStyle]}>
        <Image
          accessibilityLabel="InningsHQ"
          source={Images.splash}
          resizeMode="cover"
          fadeDuration={0}
          onLoad={handleLoad}
          onError={dismissNow}
          style={styles.image}
        />
      </Animated.View>
    );
  },
);

export default SplashOverlay;
