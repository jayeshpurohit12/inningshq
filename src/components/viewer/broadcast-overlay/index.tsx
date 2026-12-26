import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import type { BroadcastTrigger } from '../../../types/api';
import { extractYouTubeId } from '../../../utils/cricket';
import TeamCrest from '../../common/team-crest';

import YouTubePlayer from './YouTubePlayer';
import styles from './styles';
import type { BroadcastOverlayProps } from './interfaces';

interface EventBanner {
  label: string;
  detail: string;
  tone: 'lime' | 'wicket' | 'over';
}

function getBanner(triggers: BroadcastTrigger[]): EventBanner | null {
  if (!triggers.length) return null;
  const mc = triggers.find(t => t.type === 'MATCH_COMPLETE');
  if (mc) {
    return {
      label: 'WINNER',
      detail: mc.winnerName ?? 'Match Complete',
      tone: 'lime',
    };
  }
  const wt = triggers.find(t => t.type === 'WICKET');
  if (wt) {
    const bowler = wt.fielderName ? ` · ${wt.fielderName}` : '';
    return {
      label: 'WICKET',
      detail: `${wt.dismissedName ?? wt.kind.toUpperCase()}${bowler}`,
      tone: 'wicket',
    };
  }
  if (triggers.some(t => t.type === 'SIX')) {
    return { label: 'SIX!', detail: 'Maximum', tone: 'lime' };
  }
  if (triggers.some(t => t.type === 'FOUR')) {
    return { label: 'FOUR!', detail: 'Boundary', tone: 'lime' };
  }
  const ms = triggers.find(t => t.type === 'FIFTY' || t.type === 'HUNDRED');
  if (ms && (ms.type === 'FIFTY' || ms.type === 'HUNDRED')) {
    return {
      label: ms.type === 'HUNDRED' ? '100!' : '50!',
      detail: ms.playerName ?? 'Milestone',
      tone: 'lime',
    };
  }
  const oc = triggers.find(t => t.type === 'OVER_COMPLETE');
  if (oc) {
    return {
      label: `OV ${oc.over}`,
      detail: `${oc.runs}r · ${oc.wickets}w`,
      tone: 'over',
    };
  }
  return null;
}

export const BroadcastOverlay = memo(
  ({
    overlay,
    videoUrl,
    connectionStatus,
    isFullscreen = false,
    onToggleFullscreen,
  }: BroadcastOverlayProps) => {
    const insets = useSafeAreaInsets();
    const [embedError, setEmbedError] = useState<{
      failed: boolean;
      code?: number;
    }>({ failed: false });
    const [retryKey, setRetryKey] = useState(0);

    const bannerProgress = useSharedValue(0);
    const bannerOpacity = useSharedValue(0);

    const banner = useMemo(
      () => getBanner(overlay?.triggers ?? []),
      [overlay?.triggers],
    );

    const youtubeId = useMemo(
      () => (videoUrl ? extractYouTubeId(videoUrl) : null),
      [videoUrl],
    );

    useEffect(() => {
      setEmbedError({ failed: false });
      setRetryKey(0);
    }, [youtubeId]);

    useEffect(() => {
      if (!banner) {
        bannerOpacity.value = withTiming(0, { duration: 160 });
        return;
      }
      bannerProgress.value = 0;
      bannerOpacity.value = 0;
      bannerProgress.value = withSpring(1, { damping: 14, stiffness: 220 });
      bannerOpacity.value = withTiming(1, { duration: 180 });
      return () => {
        cancelAnimation(bannerProgress);
        cancelAnimation(bannerOpacity);
      };
    }, [banner, bannerProgress, bannerOpacity]);

    const bannerAnimatedStyle = useAnimatedStyle(() => ({
      opacity: bannerOpacity.value,
      transform: [
        { translateY: (1 - bannerProgress.value) * 10 },
        { scale: 0.94 + 0.06 * bannerProgress.value },
      ],
    }));

    const handleEmbedError = useCallback((code?: number) => {
      setEmbedError({ failed: true, code });
    }, []);

    const handleRetry = useCallback(() => {
      setEmbedError({ failed: false });
      setRetryKey(k => k + 1);
    }, []);

    const syncLabel =
      connectionStatus === 'live'
        ? 'LIVE SYNC'
        : connectionStatus.toUpperCase();

    const fullscreenBtnPos = useMemo(
      () =>
        isFullscreen
          ? {
              top: Math.max(insets.top + 12, 24),
              right: Math.max(insets.right + 16, 20),
            }
          : undefined,
      [isFullscreen, insets.top, insets.right],
    );

    // No valid YouTube link: compact broadcast scoreboard card.
    if (!youtubeId) {
      if (!overlay) return null;

      const isOver = banner?.tone === 'over';
      const isWicket = banner?.tone === 'wicket';
      const batters = [
        overlay.strikerName ? `${overlay.strikerName}*` : null,
        overlay.partnerName ?? null,
      ]
        .filter(Boolean)
        .join(', ');

      return (
        <View style={styles.stageOuter}>
          <LinearGradient
            colors={[Colors.indigoDeep, Colors.indigo, Colors.indigoMid]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.scoreStage}>
            <View style={styles.topRow}>
              <View style={styles.liveChip}>
                <View
                  style={[
                    styles.liveDot,
                    connectionStatus === 'live' && styles.liveDotOn,
                  ]}
                />
                <Text style={styles.liveText}>{syncLabel}</Text>
              </View>
              <View
                style={[
                  styles.rightPill,
                  overlay.freeHit && styles.rightPillLime,
                ]}
              >
                <Text
                  style={[
                    styles.rightPillText,
                    overlay.freeHit && styles.rightPillTextDark,
                  ]}
                >
                  {overlay.freeHit
                    ? 'FREE HIT'
                    : overlay.superOver
                    ? 'SUPER OVER'
                    : `CRR ${overlay.runRate.toFixed(2)}`}
                </Text>
              </View>
            </View>

            <View style={styles.scoreMain}>
              <TeamCrest
                name={overlay.teamName ?? 'BAT'}
                size={scale(46)}
                seed={overlay.team}
              />
              <View style={styles.scoreCenter}>
                <Text style={styles.teamName} numberOfLines={1}>
                  {overlay.teamName ?? 'Batting Team'}
                </Text>
                <View style={styles.scoreLine}>
                  <Text style={styles.bigScore}>
                    {overlay.runs}/{overlay.wickets}
                  </Text>
                  <Text style={styles.oversInline}>{overlay.overs} ov</Text>
                </View>
                <Text style={styles.subLine} numberOfLines={1}>
                  {overlay.bowlingTeamName
                    ? `vs ${overlay.bowlingTeamName}`
                    : 'In progress'}
                  {overlay.target > 0 ? ` · Target ${overlay.target}` : ''}
                </Text>
              </View>

              {banner ? (
                <Animated.View
                  style={[
                    styles.eventChip,
                    isWicket && styles.eventChipWicket,
                    isOver && styles.eventChipOver,
                    bannerAnimatedStyle,
                  ]}
                >
                  <Text
                    style={[
                      styles.eventLabel,
                      isWicket && styles.eventLabelLight,
                      isOver && styles.eventLabelLime,
                    ]}
                    numberOfLines={1}
                  >
                    {banner.label}
                  </Text>
                  {banner.detail ? (
                    <Text
                      style={[
                        styles.eventDetail,
                        (isWicket || isOver) && styles.eventDetailLight,
                      ]}
                      numberOfLines={1}
                    >
                      {banner.detail}
                    </Text>
                  ) : null}
                </Animated.View>
              ) : null}
            </View>

            {batters || overlay.bowlerName ? (
              <View style={styles.creaseStrip}>
                {batters ? (
                  <View style={styles.creaseItem}>
                    <Text style={styles.creaseLabel}>Bat</Text>
                    <Text style={styles.creaseValue} numberOfLines={1}>
                      {batters}
                    </Text>
                  </View>
                ) : null}
                {batters && overlay.bowlerName ? (
                  <View style={styles.creaseDivider} />
                ) : null}
                {overlay.bowlerName ? (
                  <View style={styles.creaseItem}>
                    <Text style={styles.creaseLabel}>Bowl</Text>
                    <Text style={styles.creaseValue} numberOfLines={1}>
                      {overlay.bowlerName}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        </View>
      );
    }

    // In-app fallback with Retry (no external YouTube redirect).
    if (embedError.failed) {
      return (
        <View style={styles.stageOuter}>
          <LinearGradient
            colors={[Colors.indigoDeep, Colors.indigo, Colors.indigoGrad1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.videoStage}>
            <View style={styles.topRow}>
              <View style={styles.liveChip}>
                <View
                  style={[
                    styles.liveDot,
                    connectionStatus === 'live' && styles.liveDotOn,
                  ]}
                />
                <Text style={styles.liveText}>{syncLabel}</Text>
              </View>
            </View>

            <View style={styles.fallbackCenter}>
              <Text style={styles.fallbackText}>
                {embedError.code === 101 || embedError.code === 150
                  ? `Video embedding is disabled (Error ${embedError.code}). Turn ON "Allow embedding" in YouTube Studio → Video Details → Show more.`
                  : embedError.code === 153
                  ? 'YouTube rejected the embedded player referrer (Error 153). Please retry.'
                  : embedError.code === 100
                  ? 'This YouTube stream is private or unavailable (Error 100).'
                  : embedError.code
                  ? `Video could not play inline (Error ${embedError.code}). Please try again.`
                  : 'Video could not load right now. Please try again.'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry stream"
                onPress={handleRetry}
                style={({ pressed }) => [
                  styles.retryBtn,
                  pressed && styles.ytBtnPressed,
                ]}
              >
                <RotateCcw
                  size={scale(13)}
                  color={Colors.indigo}
                  strokeWidth={2.5}
                />
                <Text style={styles.retryBtnText}>Retry</Text>
              </Pressable>
            </View>
          </View>
        </View>
      );
    }

    // Clean in-app YouTube Live player (no overlay template, no external redirect).
    return (
      <View
        style={isFullscreen ? styles.playerFrameFullscreen : styles.playerFrame}
      >
        <YouTubePlayer
          key={`${youtubeId}-${retryKey}`}
          videoId={youtubeId}
          onEmbedError={handleEmbedError}
        />

        {onToggleFullscreen ? (
          <View
            testID="fullscreen-btn-container"
            style={[styles.topOverlayRight, fullscreenBtnPos]}
            pointerEvents="box-none"
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
              }
              hitSlop={12}
              onPress={onToggleFullscreen}
              style={({ pressed }) => [
                styles.fsBtn,
                isFullscreen && styles.fsBtnFullscreen,
                pressed && styles.ytBtnPressed,
              ]}
            >
              {isFullscreen ? (
                <Minimize2
                  size={scale(16)}
                  color={Colors.textInverse}
                  strokeWidth={2.4}
                />
              ) : (
                <Maximize2
                  size={scale(15)}
                  color={Colors.textInverse}
                  strokeWidth={2.4}
                />
              )}
            </Pressable>
          </View>
        ) : null}
      </View>
    );
  },
);

export default BroadcastOverlay;
