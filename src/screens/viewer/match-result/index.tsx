import React, { useCallback, useMemo } from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { TabBar, TabView } from 'react-native-tab-view';
import { Calendar, MapPin, Share2, Trophy } from 'lucide-react-native';
import ErrorState from '../../../components/common/error-state';
import GradientSurface from '../../../components/common/gradient-surface';
import PrimaryButton from '../../../components/common/primary-button';
import ScorecardView from '../../../components/common/scorecard-view';
import ScreenTopBar from '../../../components/common/screen-top-bar';
import TeamCrest from '../../../components/common/team-crest';
import AwardsList from '../../../components/viewer/awards-list';
import MvpCard from '../../../components/viewer/mvp-card';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import {
  buildPlayerAvatarMap,
  formatMatchDate,
  formatOvers,
} from '../../../utils/cricket';

import { useMatchResultScreen } from './hooks';
import MatchResultSkeleton from './skeleton/MatchResultSkeleton';
import styles from './styles';
import type { Props, ResultRoute } from './interfaces';

const ROUTES: ResultRoute[] = [
  { key: 'summary', title: 'Summary' },
  { key: 'scorecard', title: 'Scorecard' },
];

const HERO_COLORS = [Colors.indigoDeep, Colors.indigo, Colors.indigoMid];

export const MatchResultScreen: React.FC<Props> = ({ route, navigation }) => {
  const layout = useWindowDimensions();
  const {
    index,
    setIndex,
    cup,
    match,
    allInnings,
    teamA,
    teamB,
    winner,
    teamAInnings,
    teamBInnings,
    superOverLine,
    resultSummary,
    stageLabel,
    mvp,
    mvpTeam,
    playerTeamMap,
    isLoading,
    isError,
    errorMessage,
    isRefetching,
    handleRefresh,
    handleOpenPlayer,
    handleWatchReplay,
    handleShare,
  } = useMatchResultScreen({ route, navigation });

  const rightAction = useMemo(
    () =>
      match
        ? {
          icon: (
            <Share2
              size={scale(16)}
              color={Colors.indigo}
              strokeWidth={2.2}
            />
          ),
          accessibilityLabel: 'Share match result',
          onPress: handleShare,
        }
        : undefined,
    [match, handleShare],
  );

  const playerAvatarMap = useMemo(
    () => buildPlayerAvatarMap(cup?.players),
    [cup?.players],
  );
  const mvpAvatarUri = mvp
    ? mvp.avatar ?? playerAvatarMap.get(mvp.id)
    : null;

  const renderTabBar = useCallback(
    (props: React.ComponentProps<typeof TabBar<ResultRoute>>) => (
      <TabBar
        {...props}
        style={styles.tabBar}
        tabStyle={styles.tabItem}
        indicatorStyle={styles.tabIndicator}
        activeColor={Colors.indigo}
        inactiveColor={Colors.textMuted}
        pressColor={Colors.indigoTint}
      />
    ),
    [],
  );

  const renderScene = useCallback(
    ({ route: tabRoute }: { route: ResultRoute }) => {
      if (tabRoute.key === 'scorecard') {
        return (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.tabContent}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching && index === 1}
                onRefresh={handleRefresh}
                tintColor={Colors.indigo}
              />
            }
          >
            <ScorecardView
              innings={allInnings}
              teams={cup?.teams ?? []}
              players={cup?.players ?? []}
              matchOvers={cup?.overs ?? 0}
              isLive={false}
            />
          </ScrollView>
        );
      }

      return (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.tabContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && index === 0}
              onRefresh={handleRefresh}
              tintColor={Colors.indigo}
            />
          }
        >
          <MvpCard
            badge="Player of the Match"
            award={mvp}
            team={mvpTeam}
            avatarUri={mvpAvatarUri}
            onPress={handleOpenPlayer}
          />

          <AwardsList
            title="Match Awards"
            awards={match?.awards}
            playerTeamMap={playerTeamMap}
            playerAvatarMap={playerAvatarMap}
            onOpenPlayer={handleOpenPlayer}
          />

          {match?.venue || match?.time || cup ? (
            <View>
              <Text style={styles.sectionTitle}>Match Info</Text>
              <View style={styles.infoCard}>
                {match?.venue || cup?.venue ? (
                  <View style={styles.infoRow}>
                    <MapPin
                      size={scale(14)}
                      color={Colors.indigo}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.infoText} numberOfLines={1}>
                      {match?.venue || cup?.venue}
                    </Text>
                  </View>
                ) : null}
                {match?.time ? (
                  <View style={styles.infoRow}>
                    <Calendar
                      size={scale(14)}
                      color={Colors.indigo}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.infoText}>
                      {formatMatchDate(match.time)}
                    </Text>
                  </View>
                ) : null}
                {cup ? (
                  <View style={styles.infoRow}>
                    <Trophy
                      size={scale(14)}
                      color={Colors.indigo}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.infoText}>
                      {match?.overs ?? cup.overs} overs ·{' '}
                      {cup.ballType === 'leather' ? 'Leather' : 'Tennis'} ball
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}

          <PrimaryButton
            title="Watch Replay & Commentary"
            variant="lime"
            onPress={handleWatchReplay}
            style={styles.cta}
          />
        </ScrollView>
      );
    },
    [
      allInnings,
      cup,
      match,
      mvp,
      mvpTeam,
      mvpAvatarUri,
      playerTeamMap,
      playerAvatarMap,
      isRefetching,
      index,
      handleRefresh,
      handleOpenPlayer,
      handleWatchReplay,
    ],
  );

  const aWon = Boolean(winner && teamA && winner.id === teamA.id);
  const bWon = Boolean(winner && teamB && winner.id === teamB.id);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <ScreenTopBar
        eyebrow={[cup?.name, stageLabel].filter(Boolean).join(' · ') || 'Match'}
        title="Match Result"
        onBack={() => navigation.goBack()}
        rightAction={rightAction}
      />

      {isLoading ? (
        <MatchResultSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load match result"
          message={errorMessage}
          onRetry={handleRefresh}
        />
      ) : (
        <>
          <GradientSurface colors={HERO_COLORS} contentStyle={styles.heroInner}>
            <View style={styles.heroMetaRow}>
              <View style={styles.stagePill}>
                <Text style={styles.stagePillText}>{stageLabel}</Text>
              </View>
              {match?.venue || cup?.venue ? (
                <Text style={styles.heroMetaText} numberOfLines={1}>
                  {match?.venue || cup?.venue}
                </Text>
              ) : null}
            </View>

            <View style={styles.matchupRow}>
              <View style={styles.teamCol}>
                <View style={[styles.crestWrap, aWon && styles.crestWinner]}>
                  <TeamCrest
                    name={teamA?.name ?? 'A'}
                    size={scale(48)}
                    seed={teamA?.id}
                    imageUri={teamA?.icon}
                  />
                </View>
                <Text style={styles.teamName} numberOfLines={2}>
                  {teamA?.name ?? 'Team A'}
                </Text>
                {teamAInnings ? (
                  <>
                    <Text
                      style={[styles.teamScore, aWon && styles.teamScoreWinner]}
                    >
                      {teamAInnings.runs}/{teamAInnings.wickets}
                    </Text>
                    <Text style={styles.teamOvers}>
                      {formatOvers(teamAInnings.balls)} ov
                    </Text>
                  </>
                ) : null}
              </View>

              <View style={styles.vsBadge}>
                <Text style={styles.vsText}>VS</Text>
              </View>

              <View style={styles.teamCol}>
                <View style={[styles.crestWrap, bWon && styles.crestWinner]}>
                  <TeamCrest
                    name={teamB?.name ?? 'B'}
                    size={scale(48)}
                    seed={teamB?.id}
                    imageUri={teamB?.icon}
                  />
                </View>
                <Text style={styles.teamName} numberOfLines={2}>
                  {teamB?.name ?? 'Team B'}
                </Text>
                {teamBInnings ? (
                  <>
                    <Text
                      style={[styles.teamScore, bWon && styles.teamScoreWinner]}
                    >
                      {teamBInnings.runs}/{teamBInnings.wickets}
                    </Text>
                    <Text style={styles.teamOvers}>
                      {formatOvers(teamBInnings.balls)} ov
                    </Text>
                  </>
                ) : null}
              </View>
            </View>

            <View style={styles.resultStrip}>
              <Text style={styles.resultText}>{resultSummary}</Text>
              {superOverLine ? (
                <Text style={styles.soText}>Super Over: {superOverLine}</Text>
              ) : null}
            </View>
          </GradientSurface>

          <TabView
            navigationState={{ index, routes: ROUTES }}
            renderScene={renderScene}
            onIndexChange={setIndex}
            initialLayout={{ width: layout.width }}
            renderTabBar={renderTabBar}
            commonOptions={{ labelStyle: styles.tabLabel }}
            lazy
          />
        </>
      )}
    </View>
  );
};

export default MatchResultScreen;
