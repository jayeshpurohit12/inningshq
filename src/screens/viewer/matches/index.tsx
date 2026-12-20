import React, { memo, useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { TabBar, TabView } from 'react-native-tab-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar, MapPin, Play, Trophy, Tv } from 'lucide-react-native';
import EmptyState from '../../../components/common/empty-state';
import ErrorState from '../../../components/common/error-state';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import type { MatchListItem } from '../../../types/api';
import {
  formatMatchDate,
  formatMatchTime,
  formatOvers,
} from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';

import { useMatchesScreen } from './hooks';
import styles from './styles';
import MatchesSkeleton from './skeleton/MatchesSkeleton';
import type {
  MatchRoute,
  MatchTabKey,
  ViewerMatchCardProps,
} from './interfaces';

function formatTeamScore(match: MatchListItem, teamId: number): string | null {
  const innings = match.state?.innings;
  if (!innings?.length) return null;
  for (let i = innings.length - 1; i >= 0; i -= 1) {
    const inn = innings[i];
    if (inn.team === teamId) {
      return `${inn.runs}/${inn.wickets} (${formatOvers(inn.balls)})`;
    }
  }
  return null;
}

const STAGE_LABELS = {
  final: 'FINAL',
  semi: 'SEMI',
  league: 'LEAGUE',
} as const;

const ViewerMatchCard = memo(
  ({ match, isMyTeam, onPress }: ViewerMatchCardProps) => {
    const isLive = match.status === 'live';
    const isFinal = match.status === 'finished';
    const nameA = match.teamAName ?? `Team #${match.a}`;
    const nameB = match.teamBName ?? `Team #${match.b}`;
    const scoreA = formatTeamScore(match, match.a);
    const scoreB = formatTeamScore(match, match.b);
    const stageText = STAGE_LABELS[match.stage] ?? 'LEAGUE';
    const scheduleLabel = match.time
      ? `${formatMatchDate(match.time)} · ${formatMatchTime(match.time)}`
      : 'Time TBD';

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${
          isLive ? 'Watch live' : isFinal ? 'View results' : 'View match'
        } ${nameA} vs ${nameB}`}
        onPress={() => onPress(match)}
        style={({ pressed }) => [
          styles.card,
          isLive && styles.cardLive,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardBody}>
          <View style={styles.topMetaRow}>
            <View
              style={[
                styles.statusBadge,
                isLive && styles.statusBadgeLive,
                isFinal && styles.statusBadgeFinal,
              ]}
            >
              {isLive ? <View style={styles.liveDot} /> : null}
              <Text
                style={[
                  styles.statusText,
                  isLive && styles.statusTextLive,
                  isFinal && styles.statusTextFinal,
                ]}
              >
                {isLive ? 'LIVE' : isFinal ? 'FINAL' : 'UPCOMING'}
              </Text>
            </View>
            {isMyTeam ? (
              <View style={styles.mineBadge}>
                <Text style={styles.mineBadgeText}>YOUR TEAM</Text>
              </View>
            ) : null}
            <Text style={styles.cupMeta} numberOfLines={1}>
              {[match.cupName, stageText].filter(Boolean).join(' · ')}
            </Text>
          </View>

          <View style={styles.teamRow}>
            <View style={styles.teamLeft}>
              <TeamCrest name={nameA} size={28} seed={match.a} />
              <Text style={styles.teamName} numberOfLines={1}>
                {nameA}
              </Text>
            </View>
            {scoreA ? <Text style={styles.scoreText}>{scoreA}</Text> : null}
          </View>

          <View style={styles.teamRow}>
            <View style={styles.teamLeft}>
              <TeamCrest name={nameB} size={28} seed={match.b} />
              <Text style={styles.teamName} numberOfLines={1}>
                {nameB}
              </Text>
            </View>
            {scoreB ? <Text style={styles.scoreText}>{scoreB}</Text> : null}
          </View>
        </View>

        <View style={[styles.footer, isLive && styles.footerLive]}>
          <View style={styles.infoStack}>
            {match.status === 'scheduled' ? (
              <View style={styles.infoRow}>
                <Calendar
                  size={scale(12)}
                  color={Colors.textMuted}
                  strokeWidth={2}
                />
                <Text style={styles.infoText} numberOfLines={1}>
                  {scheduleLabel}
                </Text>
              </View>
            ) : null}
            {match.venue ? (
              <View style={styles.infoRow}>
                <MapPin
                  size={scale(12)}
                  color={Colors.textMuted}
                  strokeWidth={2}
                />
                <Text style={styles.infoText} numberOfLines={1}>
                  {match.venue}
                </Text>
              </View>
            ) : null}
          </View>

          <View
            style={[
              styles.ctaPill,
              isLive && styles.ctaPillLive,
              isFinal && styles.ctaPillFinal,
            ]}
          >
            {isLive ? (
              <Play
                size={scale(10)}
                color={Colors.indigo}
                fill={Colors.indigo}
              />
            ) : isFinal ? (
              <Trophy
                size={scale(11)}
                color={Colors.indigo}
                strokeWidth={2.3}
              />
            ) : null}
            <Text
              style={[
                styles.ctaText,
                isLive && styles.ctaTextLive,
                isFinal && styles.ctaTextFinal,
              ]}
            >
              {isLive ? 'Watch live' : isFinal ? 'Awards' : 'Details'}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  },
);

const keyExtractor = (item: MatchListItem) => String(item.id);

export const MatchesScreen: React.FC = () => {
  const layout = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    index,
    setIndex,
    cupFilter,
    setCupFilter,
    cupOptions,
    myTeamIds,
    allLive,
    liveMatches,
    upcomingMatches,
    finishedMatches,
    liveQuery,
    upcomingQuery,
    finishedQuery,
    routes,
    isRefetching,
    handleOpenMatch,
    onRefreshAll,
  } = useMatchesScreen();

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(14)),
    }),
    [insets.top],
  );

  const renderMatchItem = useCallback(
    ({ item }: { item: MatchListItem }) => (
      <ViewerMatchCard
        match={item}
        isMyTeam={myTeamIds.has(item.a) || myTeamIds.has(item.b)}
        onPress={handleOpenMatch}
      />
    ),
    [myTeamIds, handleOpenMatch],
  );

  const renderScene = useCallback(
    ({ route }: { route: MatchRoute }) => {
      const key: MatchTabKey = route.key;
      const query =
        key === 'live'
          ? liveQuery
          : key === 'upcoming'
          ? upcomingQuery
          : finishedQuery;
      const data =
        key === 'live'
          ? liveMatches
          : key === 'upcoming'
          ? upcomingMatches
          : finishedMatches;

      if (query.isLoading && data.length === 0) {
        return <MatchesSkeleton />;
      }

      if (query.isError && data.length === 0) {
        return (
          <ErrorState
            title="Could not load matches"
            message={getErrorMessage(query.error)}
            onRetry={() => query.refetch()}
          />
        );
      }

      const emptyIcon =
        key === 'live' ? (
          <Tv size={scale(34)} color={Colors.indigo} strokeWidth={1.8} />
        ) : key === 'upcoming' ? (
          <Calendar size={scale(34)} color={Colors.indigo} strokeWidth={1.8} />
        ) : (
          <Trophy size={scale(34)} color={Colors.indigo} strokeWidth={1.8} />
        );

      const emptyTitle =
        key === 'live'
          ? 'No live matches right now'
          : key === 'upcoming'
          ? 'No upcoming fixtures'
          : 'No completed results yet';

      const emptySubtitle =
        key === 'live'
          ? 'Live scores update automatically the moment a match starts.'
          : key === 'upcoming'
          ? 'Scheduled fixtures will appear here as soon as organizers publish them.'
          : 'Final scores and match awards appear here once games wrap up.';

      return (
        <FlatList
          data={data}
          keyExtractor={keyExtractor}
          renderItem={renderMatchItem}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
          removeClippedSubviews
          contentContainerStyle={[
            styles.list,
            data.length === 0 && styles.listEmpty,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={
                isRefetching &&
                ((key === 'live' && index === 0) ||
                  (key === 'upcoming' && index === 1) ||
                  (key === 'finished' && index === 2))
              }
              onRefresh={onRefreshAll}
              tintColor={Colors.indigo}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={emptyIcon}
              title={emptyTitle}
              subtitle={emptySubtitle}
              actionLabel={
                cupFilter !== null
                  ? 'Show All Tournaments'
                  : key === 'live' && upcomingMatches.length > 0
                  ? 'View Fixtures'
                  : undefined
              }
              onAction={
                cupFilter !== null
                  ? () => setCupFilter(null)
                  : key === 'live' && upcomingMatches.length > 0
                  ? () => setIndex(1)
                  : undefined
              }
            />
          }
        />
      );
    },
    [
      liveQuery,
      upcomingQuery,
      finishedQuery,
      liveMatches,
      upcomingMatches,
      finishedMatches,
      renderMatchItem,
      isRefetching,
      index,
      onRefreshAll,
      cupFilter,
      setCupFilter,
      setIndex,
    ],
  );

  const renderTabBar = useCallback(
    (props: React.ComponentProps<typeof TabBar<MatchRoute>>) => (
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

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.topHeader, headerPadding]}>
        <View style={styles.titleGroup}>
          <Text style={styles.eyebrow}>INNINGS HQ</Text>
          <Text style={styles.screenTitle}>Matches</Text>
        </View>
        {allLive.length > 0 ? (
          <View style={styles.liveChip}>
            <View style={styles.liveDot} />
            <Text style={styles.liveChipText}>{allLive.length} Live</Text>
          </View>
        ) : null}
      </View>

      {cupOptions.length > 1 ? (
        <View style={styles.filterWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContent}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: cupFilter === null }}
              onPress={() => setCupFilter(null)}
              style={[
                styles.filterPill,
                cupFilter === null && styles.filterPillActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  cupFilter === null && styles.filterTextActive,
                ]}
              >
                All
              </Text>
            </Pressable>
            {cupOptions.map(cup => {
              const active = cupFilter === cup.id;
              return (
                <Pressable
                  key={cup.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setCupFilter(cup.id)}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.filterTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {cup.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={{ width: layout.width }}
        renderTabBar={renderTabBar}
        commonOptions={{ labelStyle: styles.tabLabel }}
        lazy
      />
    </View>
  );
};

export default MatchesScreen;
