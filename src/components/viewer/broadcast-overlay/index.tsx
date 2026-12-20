import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { ExternalLink, Play } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import type { BroadcastTrigger } from '../../../types/api';
import { extractYouTubeId, teamInitials } from '../../../utils/cricket';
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
    liveStats,
  }: BroadcastOverlayProps) => {
    const [embedFailed, setEmbedFailed] = useState(false);

    // GPU-composited UI-thread shared values (transform + opacity only — zero frame drops).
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
    const safeYouTubeUrl = useMemo(
      () => (youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : null),
      [youtubeId],
    );

    // Reset embed failure flag when creator updates the stream link.
    useEffect(() => {
      setEmbedFailed(false);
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

    const handleEmbedError = useCallback(() => {
      setEmbedFailed(true);
    }, []);

    const handleOpenYouTube = useCallback(() => {
      if (!safeYouTubeUrl) return;
      Linking.openURL(safeYouTubeUrl).catch(() => {});
    }, [safeYouTubeUrl]);

    const syncLabel =
      connectionStatus === 'live'
        ? 'LIVE SYNC'
        : connectionStatus.toUpperCase();

    // No valid YouTube link: compact broadcast scoreboard card.
    if (!youtubeId || !safeYouTubeUrl) {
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

    const isVideoOver = banner?.tone === 'over';
    const isVideoWicket = banner?.tone === 'wicket';

    const strikerText =
      liveStats?.strikerLabel ??
      (overlay?.strikerName ? `${overlay.strikerName}*` : '');
    const partnerText = liveStats?.partnerLabel ?? overlay?.partnerName ?? '';
    const bowlerText = liveStats?.bowlerLabel ?? overlay?.bowlerName ?? '';
    const rightStatus =
      banner && !isVideoOver
        ? banner.label
        : overlay?.freeHit
        ? 'FREE HIT'
        : liveStats?.chaseLabel
        ? liveStats.chaseLabel
        : overlay
        ? `CRR ${overlay.runRate.toFixed(2)}`
        : '';

    // Fallback card if YouTube owner disabled embedding or iframe failed to load.
    if (embedFailed) {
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
                Inline playback is unavailable for this YouTube stream.
              </Text>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Open YouTube Live"
                onPress={handleOpenYouTube}
                style={({ pressed }) => [
                  styles.fallbackBtn,
                  pressed && styles.ytBtnPressed,
                ]}
              >
                <Play
                  size={scale(12)}
                  color={Colors.textInverse}
                  fill={Colors.textInverse}
                />
                <Text style={styles.fallbackBtnText}>Open in YouTube</Text>
              </Pressable>
            </View>

            {overlay ? (
              <View style={styles.tvBar}>
                <View style={styles.tvLeft}>
                  <TeamCrest
                    name={overlay.teamName ?? 'BAT'}
                    size={scale(26)}
                    seed={overlay.team}
                  />
                  <View style={styles.tvScoreBlock}>
                    <View style={styles.tvScoreLine}>
                      <Text style={styles.tvTeam}>
                        {teamInitials(overlay.teamName ?? 'BAT')}
                      </Text>
                      <Text style={styles.tvScore}>
                        {overlay.runs}/{overlay.wickets}
                      </Text>
                    </View>
                    <Text style={styles.tvOvers}>{overlay.overs} ov</Text>
                  </View>
                </View>
                <View style={styles.tvRight}>
                  <View style={styles.tvMetaLine}>
                    <Text style={styles.tvBatterPrimary} numberOfLines={1}>
                      {strikerText || 'Live match'}
                    </Text>
                    <Text
                      style={[
                        styles.tvRate,
                        isVideoWicket && styles.tvRateWicket,
                      ]}
                    >
                      {rightStatus}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      );
    }

    // Live TV Mode: 16:9 isolated YouTube WebView + non-blocking bottom broadcast overlay.
    return (
      <View style={styles.playerFrame}>
        <YouTubePlayer videoId={youtubeId} onEmbedError={handleEmbedError} />

        {/* Top overlay: only YouTube button accepts touches; video underneath stays interactive. */}
        <View style={styles.topOverlay} pointerEvents="box-none">
          <View style={styles.syncBadge} pointerEvents="none">
            <View
              style={[
                styles.liveDot,
                connectionStatus === 'live' && styles.liveDotOn,
              ]}
            />
            <Text style={styles.syncBadgeText}>
              {connectionStatus === 'live' ? 'SYNC' : syncLabel}
            </Text>
          </View>

          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Open YouTube Live"
            onPress={handleOpenYouTube}
            style={({ pressed }) => [
              styles.ytBtn,
              pressed && styles.ytBtnPressed,
            ]}
          >
            <ExternalLink
              size={scale(11)}
              color={Colors.textInverse}
              strokeWidth={2.5}
            />
            <Text style={styles.ytText}>YouTube</Text>
          </Pressable>
        </View>

        {/* Bottom TV Broadcast Template: pointerEvents="none" so player controls always work. */}
        {overlay ? (
          <View style={styles.bottomOverlay} pointerEvents="none">
            {banner ? (
              <View style={styles.popupRow}>
                <Animated.View
                  style={[
                    styles.tvPopup,
                    isVideoWicket && styles.tvPopupWicket,
                    isVideoOver && styles.tvPopupOver,
                    bannerAnimatedStyle,
                  ]}
                >
                  <Text
                    style={[
                      styles.tvPopupLabel,
                      isVideoWicket && styles.tvPopupTextLight,
                      isVideoOver && styles.tvPopupTextLime,
                    ]}
                    numberOfLines={1}
                  >
                    {banner.label}
                  </Text>
                  {banner.detail ? (
                    <Text
                      style={[
                        styles.tvPopupDetail,
                        (isVideoWicket || isVideoOver) &&
                          styles.tvPopupTextLight,
                      ]}
                      numberOfLines={1}
                    >
                      {banner.detail}
                    </Text>
                  ) : null}
                </Animated.View>
              </View>
            ) : null}

            <View style={styles.tvBar}>
              <View style={styles.tvLeft}>
                <TeamCrest
                  name={overlay.teamName ?? 'BAT'}
                  size={scale(26)}
                  seed={overlay.team}
                />
                <View style={styles.tvScoreBlock}>
                  <View style={styles.tvScoreLine}>
                    <Text style={styles.tvTeam}>
                      {teamInitials(overlay.teamName ?? 'BAT')}
                    </Text>
                    <Text style={styles.tvScore}>
                      {overlay.runs}/{overlay.wickets}
                    </Text>
                  </View>
                  <Text style={styles.tvOvers}>{overlay.overs} ov</Text>
                </View>
              </View>

              <View style={styles.tvRight}>
                {strikerText || partnerText ? (
                  <View style={styles.tvMetaLine}>
                    <Text style={styles.tvBatterPrimary} numberOfLines={1}>
                      {strikerText}
                    </Text>
                    {partnerText ? (
                      <Text style={styles.tvBatterSecondary} numberOfLines={1}>
                        {partnerText}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
                <View style={styles.tvMetaLine}>
                  <Text style={styles.tvBowler} numberOfLines={1}>
                    {bowlerText ||
                      (overlay.bowlingTeamName
                        ? `vs ${overlay.bowlingTeamName}`
                        : 'In progress')}
                  </Text>
                  {rightStatus ? (
                    <Text
                      style={[
                        styles.tvRate,
                        isVideoWicket && styles.tvRateWicket,
                      ]}
                    >
                      {rightStatus}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    );
  },
);

export default BroadcastOverlay;
