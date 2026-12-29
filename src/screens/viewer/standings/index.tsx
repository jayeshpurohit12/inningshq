import React, { useCallback, useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { TabBar, TabView } from 'react-native-tab-view';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ChevronRight,
  MapPin,
  Trophy,
  Users,
} from 'lucide-react-native';
import BracketPreview from '../../../components/common/bracket-preview';
import EmptyState from '../../../components/common/empty-state';
import ErrorState from '../../../components/common/error-state';
import PointsTable from '../../../components/common/points-table';
import TeamCrest from '../../../components/common/team-crest';
import MatchCard from '../../../components/viewer/match-card';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import type { PlayoffFormat } from '../../../types/api';
import { getErrorMessage } from '../../../utils/error';

import { useStandingsScreen } from './hooks';
import styles from './styles';
import StandingsSkeleton from './skeleton/StandingsSkeleton';
import type { Props, StandingsRoute } from './interfaces';
import routes from '../../../routes';

const FORMAT_LABELS: Record<PlayoffFormat, string> = {
  top4: 'Top 4 Playoffs',
  top3: 'Top 3 Playoffs',
  standard: 'Standard Semis',
  custom: 'Custom Bracket',
};

const ROUTES: StandingsRoute[] = [
  { key: 'standings', title: 'Table' },
  { key: 'fixtures', title: 'Fixtures' },
  { key: 'results', title: 'Results' },
  { key: 'bracket', title: 'Bracket' },
];

export const StandingsScreen: React.FC<Props> = ({ route }) => {
  const layout = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    navigation,
    isTabMode,
    canManageCup,
    cups,
    selectedCupId,
    setSelectedCupId,
    index,
    setIndex,
    cup,
    cupQuery,
    myTeamIds,
    teamMap,
    upcoming,
    finished,
    liveCount,
    isLoadingInitial,
    isRefetching,
    handleRefresh,
  } = useStandingsScreen(route?.params?.cupId);

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(14)),
    }),
    [insets.top],
  );

  const renderTabBar = useCallback(
    (props: React.ComponentProps<typeof TabBar<StandingsRoute>>) => (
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
    ({ route: tabRoute }: { route: StandingsRoute }) => {
      if (!cup) return null;

      if (tabRoute.key === 'standings') {
        return (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching && index === 0}
                onRefresh={handleRefresh}
                tintColor={Colors.indigo}
              />
            }
          >
            <PointsTable
              rows={cup.standings}
              teamMap={teamMap}
              myTeamIds={myTeamIds}
              metaLabel={`League Stage · ${cup.standings.length} ${
                cup.standings.length === 1 ? 'team' : 'teams'
              }`}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View tournament squads"
              onPress={() =>
                navigation.navigate(routes.TEAMS, { cupId: cup.id })
              }
              style={styles.teamsShortcut}
            >
              <View style={styles.teamsShortcutLeft}>
                <View style={styles.teamsIconBox}>
                  <Users
                    size={scale(17)}
                    color={Colors.indigo}
                    strokeWidth={2.2}
                  />
                </View>
                <View>
                  <Text style={styles.teamsShortcutTitle}>Teams & Squads</Text>
                  <Text style={styles.teamsShortcutSub}>
                    {cup.teams.length} registered teams
                  </Text>
                </View>
              </View>
              <ChevronRight
                size={scale(18)}
                color={Colors.textMuted}
                strokeWidth={2.2}
              />
            </Pressable>

            {cup.champion ? (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate(routes.TOURNAMENT_COMPLETE, {
                    cupId: cup.id,
                  })
                }
                style={({ pressed }) => [
                  styles.champBanner,
                  pressed && styles.champBannerPressed,
                ]}
              >
                <Trophy
                  size={scale(15)}
                  color={Colors.indigo}
                  strokeWidth={2.4}
                />
                <Text style={styles.champBannerText}>
                  View Champions & Awards
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
        );
      }

      if (tabRoute.key === 'fixtures') {
        return (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching && index === 1}
                onRefresh={handleRefresh}
                tintColor={Colors.indigo}
              />
            }
          >
            {upcoming.length === 0 ? (
              <View style={styles.card}>
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyTitle}>No upcoming fixtures</Text>
                  <Text style={styles.emptyText}>
                    New matches will show up here when scheduled.
                  </Text>
                </View>
              </View>
            ) : (
              upcoming.map(f => (
                <MatchCard
                  key={f.id}
                  teamAName={teamMap.get(f.a)?.name ?? `Team #${f.a}`}
                  teamBName={teamMap.get(f.b)?.name ?? `Team #${f.b}`}
                  stageLabel={f.bracketLabel}
                  status={f.status}
                  time={f.time}
                  venue={f.venue}
                  ctaLabel={
                    canManageCup
                      ? f.status === 'live'
                        ? 'Score'
                        : 'Start'
                      : f.status === 'live'
                      ? 'Watch live'
                      : 'Details'
                  }
                  onPress={() => {
                    if (canManageCup) {
                      navigation.navigate(
                        f.status === 'live' ? routes.LIVE_SCORING : routes.TOSS,
                        { matchId: f.id, cupId: cup.id },
                      );
                    } else {
                      navigation.navigate(routes.WATCH_LIVE, {
                        matchId: f.id,
                        cupId: cup.id,
                      });
                    }
                  }}
                />
              ))
            )}
          </ScrollView>
        );
      }

      if (tabRoute.key === 'results') {
        return (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching && index === 2}
                onRefresh={handleRefresh}
                tintColor={Colors.indigo}
              />
            }
          >
            {finished.length === 0 ? (
              <View style={styles.card}>
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyTitle}>No results yet</Text>
                  <Text style={styles.emptyText}>
                    Completed matches and awards appear here automatically.
                  </Text>
                </View>
              </View>
            ) : (
              finished.map(f => (
                <MatchCard
                  key={f.id}
                  teamAName={teamMap.get(f.a)?.name ?? `Team #${f.a}`}
                  teamBName={teamMap.get(f.b)?.name ?? `Team #${f.b}`}
                  stageLabel={f.bracketLabel}
                  status="finished"
                  venue={
                    f.winner
                      ? `${teamMap.get(f.winner)?.name ?? 'Winner'} won`
                      : f.venue
                  }
                  ctaLabel="Awards"
                  onPress={() =>
                    navigation.navigate(routes.MATCH_RESULT, {
                      matchId: f.id,
                      cupId: cup.id,
                    })
                  }
                />
              ))
            )}
          </ScrollView>
        );
      }

      return (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && index === 3}
              onRefresh={handleRefresh}
              tintColor={Colors.indigo}
            />
          }
        >
          <BracketPreview format={cup.format} />
          {cup.champion ? (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate(routes.TOURNAMENT_COMPLETE, {
                  cupId: cup.id,
                })
              }
              style={({ pressed }) => [
                styles.champBanner,
                pressed && styles.champBannerPressed,
              ]}
            >
              <Trophy
                size={scale(15)}
                color={Colors.indigo}
                strokeWidth={2.4}
              />
              <Text style={styles.champBannerText}>
                View Champions & Awards
              </Text>
            </Pressable>
          ) : null}
        </ScrollView>
      );
    },
    [
      cup,
      isRefetching,
      index,
      handleRefresh,
      teamMap,
      myTeamIds,
      upcoming,
      finished,
      canManageCup,
      navigation,
    ],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.topBar, headerPadding]}>
        {!isTabMode ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && styles.backBtnPressed,
            ]}
          >
            <ArrowLeft
              size={scale(18)}
              color={Colors.indigo}
              strokeWidth={2.2}
            />
          </Pressable>
        ) : null}
        <View style={styles.headerText}>
          <Text style={styles.headerEyebrow}>INNINGS HQ</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Standings
          </Text>
        </View>
        {liveCount > 0 ? (
          <View style={styles.liveChip}>
            <View style={styles.liveDot} />
            <Text style={styles.liveChipText}>{liveCount} Live</Text>
          </View>
        ) : null}
      </View>

      {isTabMode && cups.length > 1 ? (
        <View style={styles.switcherWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.switcherContent}
          >
            {cups.map(item => {
              const active = item.id === selectedCupId;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setSelectedCupId(item.id)}
                  style={[styles.cupPill, active && styles.cupPillActive]}
                >
                  <Text
                    style={[
                      styles.cupPillText,
                      active && styles.cupPillTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {isLoadingInitial ? (
        <StandingsSkeleton />
      ) : !selectedCupId ? (
        <EmptyState
          icon={
            <Trophy size={scale(36)} color={Colors.indigo} strokeWidth={1.8} />
          }
          title="No tournaments yet"
          subtitle="Published tournaments, points tables, and brackets will appear here."
        />
      ) : cupQuery.isError && !cup ? (
        <ErrorState
          title="Could not load standings"
          message={getErrorMessage(cupQuery.error)}
          onRetry={handleRefresh}
        />
      ) : cup ? (
        <>
          <View style={styles.heroOuter}>
            <LinearGradient
              colors={[Colors.indigoDeep, Colors.indigo, Colors.indigoMid]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroInner}>
              <View style={styles.heroTop}>
                <TeamCrest
                  name={cup.name}
                  size={48}
                  seed={cup.id}
                  imageUri={cup.logo}
                />
                <View style={styles.heroInfo}>
                  <Text style={styles.heroTitle} numberOfLines={1}>
                    {cup.name}
                  </Text>
                  <View style={styles.heroMetaRow}>
                    <MapPin
                      size={scale(11)}
                      color={Colors.lime}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.heroVenue} numberOfLines={1}>
                      {cup.venue}
                    </Text>
                  </View>
                </View>
                {cup.champion ? (
                  <View style={styles.championPill}>
                    <Trophy
                      size={scale(11)}
                      color={Colors.indigo}
                      strokeWidth={2.4}
                    />
                    <Text style={styles.championText}>Complete</Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.heroChips}>
                <View style={styles.ruleChip}>
                  <Text style={styles.ruleChipText}>{cup.overs} overs</Text>
                </View>
                <View style={styles.ruleChip}>
                  <Text style={styles.ruleChipText}>
                    {cup.ballType === 'leather' ? 'Leather' : 'Tennis'} ball
                  </Text>
                </View>
                <View style={styles.ruleChip}>
                  <Text style={styles.ruleChipText}>
                    {cup.pointsPerWin} pts / win
                  </Text>
                </View>
                <View style={styles.ruleChip}>
                  <Text style={styles.ruleChipText}>
                    {FORMAT_LABELS[cup.format]}
                  </Text>
                </View>
              </View>
            </View>
          </View>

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
      ) : null}
    </View>
  );
};

export default StandingsScreen;
