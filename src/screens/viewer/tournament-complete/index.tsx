import React, { memo, useCallback, useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ArrowLeft, BarChart3, MapPin, Share2 } from 'lucide-react-native';
import ErrorState from '../../../components/common/error-state';
import GradientSurface from '../../../components/common/gradient-surface';
import PrimaryButton from '../../../components/common/primary-button';
import ScreenTopBar from '../../../components/common/screen-top-bar';
import AwardsList from '../../../components/viewer/awards-list';
import MvpCard from '../../../components/viewer/mvp-card';
import TournamentPodium from '../../../components/viewer/tournament-podium';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

import { useTournamentCompleteScreen } from './hooks';
import TournamentCompleteSkeleton from './skeleton/TournamentCompleteSkeleton';
import styles from './styles';
import type { Props } from './interfaces';

const STAGE_COLORS = [Colors.indigoDeep, Colors.indigo, Colors.indigoGrad4];

const StageSpotlight = memo(() => (
  <Svg
    pointerEvents="none"
    style={StyleSheet.absoluteFill}
    width="100%"
    height="100%"
  >
    <Defs>
      <RadialGradient id="champSpot" cx="50%" cy="46%" rx="52%" ry="50%">
        <Stop offset="0%" stopColor={Colors.lime} stopOpacity="0.16" />
        <Stop offset="55%" stopColor={Colors.lime} stopOpacity="0.04" />
        <Stop offset="100%" stopColor={Colors.indigo} stopOpacity="0" />
      </RadialGradient>
    </Defs>
    <Rect width="100%" height="100%" fill="url(#champSpot)" />
  </Svg>
));

export const TournamentCompleteScreen: React.FC<Props> = ({
  route,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const {
    cup,
    champion,
    runnerUp,
    thirdPlace,
    matchesPlayed,
    playerTeamMap,
    playerAvatarMap,
    mvp,
    mvpTeam,
    mvpAvatarUri,
    isLoading,
    isError,
    errorMessage,
    isRefetching,
    handleRefresh,
    handleOpenPlayer,
    handleOpenStandings,
    handleShare,
  } = useTournamentCompleteScreen({ route, navigation });

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const stagePadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(16)),
    }),
    [insets.top],
  );
  const stageContentStyle = useMemo(
    () => [styles.stageInner, stagePadding],
    [stagePadding],
  );
  const refreshControl = useMemo(
    () => (
      <RefreshControl
        refreshing={isRefetching}
        onRefresh={handleRefresh}
        tintColor={Colors.lime}
      />
    ),
    [isRefetching, handleRefresh],
  );

  useFocusEffect(
    useCallback(() => {
      if (isLoading || isError) {
        StatusBar.setBarStyle('dark-content', true);
      } else {
        StatusBar.setBarStyle('light-content', true);
      }
      return () => {
        StatusBar.setBarStyle('dark-content', true);
      };
    }, [isLoading, isError]),
  );

  if (isLoading) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />
        <ScreenTopBar
          eyebrow="Tournament Complete"
          title={cup?.name ?? 'Awards'}
          onBack={handleBack}
        />
        <TournamentCompleteSkeleton />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />
        <ScreenTopBar
          eyebrow="Tournament Complete"
          title={cup?.name ?? 'Awards'}
          onBack={handleBack}
        />
        <ErrorState
          title="Could not load tournament results"
          message={errorMessage}
          onRetry={handleRefresh}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces
        refreshControl={refreshControl}
      >
        {/* Seamless Full-Bleed Champions Stage */}
        <GradientSurface
          colors={STAGE_COLORS}
          style={styles.stageOuter}
          contentStyle={stageContentStyle}
        >
          {/* True soft radial spotlight (memoized SVG, zero re-parse on scroll/refresh) */}
          <StageSpotlight />

          {/* Floating Safe-Area Navigation */}
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              onPress={handleBack}
              style={({ pressed }) => [
                styles.navBtn,
                pressed && styles.navBtnPressed,
              ]}
            >
              <ArrowLeft
                size={scale(18)}
                color={Colors.textInverse}
                strokeWidth={2.4}
              />
            </Pressable>
            <View style={styles.navTitleWrap}>
              <Text style={styles.navEyebrow} numberOfLines={1}>
                Tournament Complete
              </Text>
              <Text style={styles.navTitle} numberOfLines={1}>
                {cup?.name ?? 'Awards'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share tournament results"
              hitSlop={8}
              onPress={handleShare}
              style={({ pressed }) => [
                styles.navBtn,
                pressed && styles.navBtnPressed,
              ]}
            >
              <Share2
                size={scale(17)}
                color={Colors.lime}
                strokeWidth={2.3}
              />
            </Pressable>
          </View>

          <TournamentPodium
            champion={champion}
            runnerUp={runnerUp}
            thirdPlace={thirdPlace}
          />

          {cup ? (
            <View style={styles.metaLine}>
              {cup.venue ? (
                <View style={styles.metaChip}>
                  <MapPin
                    size={scale(10)}
                    color={Colors.lime}
                    strokeWidth={2.4}
                  />
                  <Text style={styles.metaChipText} numberOfLines={1}>
                    {cup.venue}
                  </Text>
                </View>
              ) : null}
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>
                  {cup.teams.length} Teams
                </Text>
              </View>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>
                  {matchesPlayed} Matches
                </Text>
              </View>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>{cup.overs} Overs</Text>
              </View>
            </View>
          ) : null}
        </GradientSurface>

        {/* Overlapping Editorial Body */}
        <View style={styles.body}>
          <MvpCard
            badge="Player of the Tournament"
            award={mvp}
            team={mvpTeam}
            avatarUri={mvpAvatarUri}
            onPress={handleOpenPlayer}
          />

          <AwardsList
            title="Tournament Awards"
            awards={cup?.awards}
            playerTeamMap={playerTeamMap}
            playerAvatarMap={playerAvatarMap}
            onOpenPlayer={handleOpenPlayer}
          />

          <View style={styles.actionsWrap}>
            <PrimaryButton
              title="Share Results"
              variant="lime"
              onPress={handleShare}
            />
            <Pressable
              accessibilityRole="button"
              onPress={handleOpenStandings}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.secondaryBtnPressed,
              ]}
            >
              <BarChart3
                size={scale(15)}
                color={Colors.indigo}
                strokeWidth={2.4}
              />
              <Text style={styles.secondaryBtnText}>
                View Standings & Leaderboards
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default TournamentCompleteScreen;
