import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StatusBar,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { TabBar, TabView } from 'react-native-tab-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  CalendarPlus,
  CircleDot,
  MapPin,
  Play,
  Trash2,
  Trophy,
} from 'lucide-react-native';
import { CreatorMatchesApi } from '../../../apis/creator/matches';
import EmptyState from '../../../components/common/empty-state';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import {
  useMatchesQuery,
  useMeQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import type { MatchListItem } from '../../../types/api';
import {
  formatMatchDate,
  formatMatchTime,
  formatOvers,
} from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import { removeMatchFromCaches } from '../../../utils/queryCache';

import styles from './styles';
import ScoreHubSkeleton from './skeleton/ScoreHubSkeleton';
import type {
  Nav,
  ScoreMatchCardProps,
  ScoreRoute,
  ScoreTabKey,
} from './interfaces';
import routes from '../../../routes';

function formatTeamScore(match: MatchListItem, teamId: number): string | null {
  const innings = match.state?.innings;
  if (!innings) return null;
  for (let i = innings.length - 1; i >= 0; i -= 1) {
    const inn = innings[i];
    if (inn.team === teamId) {
      return `${inn.runs}/${inn.wickets} (${formatOvers(inn.balls)})`;
    }
  }
  return null;
}

const ScoreMatchCard = memo(
  ({
    match,
    deleting,
    onStart,
    onResume,
    onResults,
    onDelete,
  }: ScoreMatchCardProps) => {
    const isLive = match.status === 'live';
    const isFinal = match.status === 'finished';
    const nameA = match.teamAName ?? `Team #${match.a}`;
    const nameB = match.teamBName ?? `Team #${match.b}`;
    const scoreA = formatTeamScore(match, match.a);
    const scoreB = formatTeamScore(match, match.b);
    const stageText =
      match.stage === 'final'
        ? 'FINAL'
        : match.stage === 'semi'
        ? 'SEMI'
        : 'LEAGUE';
    const scheduleLabel =
      match.time !== null
        ? `${formatMatchDate(match.time)} · ${formatMatchTime(match.time)}`
        : 'Time TBD';

    return (
      <View style={[styles.card, isLive && styles.cardLive]}>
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
                {isLive ? 'LIVE' : isFinal ? 'FINAL' : 'READY'}
              </Text>
            </View>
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

          <View style={[styles.teamRow, styles.teamRowLast]}>
            <View style={styles.teamLeft}>
              <TeamCrest name={nameB} size={28} seed={match.b} />
              <Text style={styles.teamName} numberOfLines={1}>
                {nameB}
              </Text>
            </View>
            {scoreB ? <Text style={styles.scoreText}>{scoreB}</Text> : null}
          </View>

          <View style={styles.infoRow}>
            {match.status === 'scheduled' ? (
              <View style={styles.infoItem}>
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
              <View style={styles.infoItem}>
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
        </View>

        <View style={styles.actionBar}>
          {isLive ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onResume(match)}
              style={({ pressed }) => [
                styles.primaryAction,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Play
                size={scale(14)}
                color={Colors.textOnLime}
                fill={Colors.textOnLime}
              />
              <Text style={styles.primaryActionText}>Resume Scoring</Text>
            </Pressable>
          ) : isFinal ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onResults(match)}
              style={({ pressed }) => [
                styles.secondaryAction,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Trophy
                size={scale(14)}
                color={Colors.indigo}
                strokeWidth={2.2}
              />
              <Text style={styles.secondaryActionText}>Results & Awards</Text>
            </Pressable>
          ) : (
            <>
              <Pressable
                accessibilityRole="button"
                onPress={() => onStart(match)}
                style={({ pressed }) => [
                  styles.primaryAction,
                  pressed && styles.primaryActionPressed,
                ]}
              >
                <Play
                  size={scale(14)}
                  color={Colors.textOnLime}
                  fill={Colors.textOnLime}
                />
                <Text style={styles.primaryActionText}>Start Match</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel match"
                disabled={deleting}
                onPress={() => onDelete(match)}
                style={styles.deleteBtn}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color={Colors.wicket} />
                ) : (
                  <Trash2
                    size={scale(15)}
                    color={Colors.wicket}
                    strokeWidth={2.2}
                  />
                )}
              </Pressable>
            </>
          )}
        </View>
      </View>
    );
  },
);

export const CreatorScoreHubScreen: React.FC = () => {
  const layout = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const queryClient = useQueryClient();

  const { data: me, refetch: refetchMe } = useMeQuery();
  const liveQuery = useMatchesQuery('live');
  const upcomingQuery = useMatchesQuery('upcoming');
  const finishedQuery = useMatchesQuery('finished');

  const [index, setIndex] = useState(0);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const pickedInitialTabRef = useRef(false);

  const createdCups = useMemo(() => me?.created ?? [], [me?.created]);
  const ownedIds = useMemo(
    () => new Set(createdCups.map(c => c.id)),
    [createdCups],
  );
  const firstCupId = createdCups[0]?.id;

  const liveMatches = useMemo(
    () => (liveQuery.data ?? []).filter(m => ownedIds.has(m.cup)),
    [liveQuery.data, ownedIds],
  );
  const upcomingMatches = useMemo(
    () => (upcomingQuery.data ?? []).filter(m => ownedIds.has(m.cup)),
    [upcomingQuery.data, ownedIds],
  );
  const finishedMatches = useMemo(
    () => (finishedQuery.data ?? []).filter(m => ownedIds.has(m.cup)),
    [finishedQuery.data, ownedIds],
  );

  // If no live match exists when data loads, land directly on Upcoming so Start Match is one tap away.
  useEffect(() => {
    if (
      pickedInitialTabRef.current ||
      liveQuery.isLoading ||
      upcomingQuery.isLoading
    ) {
      return;
    }
    pickedInitialTabRef.current = true;
    if (liveMatches.length === 0 && upcomingMatches.length > 0) {
      setIndex(1);
    } else if (
      liveMatches.length === 0 &&
      upcomingMatches.length === 0 &&
      finishedMatches.length > 0
    ) {
      setIndex(2);
    }
  }, [
    liveQuery.isLoading,
    upcomingQuery.isLoading,
    liveMatches.length,
    upcomingMatches.length,
    finishedMatches.length,
  ]);

  const tabRoutes = useMemo<ScoreRoute[]>(
    () => [
      {
        key: 'live',
        title: liveMatches.length ? `Live (${liveMatches.length})` : 'Live',
      },
      {
        key: 'upcoming',
        title: upcomingMatches.length
          ? `Upcoming (${upcomingMatches.length})`
          : 'Upcoming',
      },
      {
        key: 'finished',
        title: finishedMatches.length
          ? `Results (${finishedMatches.length})`
          : 'Results',
      },
    ],
    [liveMatches.length, upcomingMatches.length, finishedMatches.length],
  );

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(16)),
    }),
    [insets.top],
  );

  const { refreshing: isRefetching, onRefresh } = usePullToRefresh(() => [
    refetchMe(),
    liveQuery.refetch(),
    upcomingQuery.refetch(),
    finishedQuery.refetch(),
  ]);

  const onStartMatch = useCallback(
    (match: MatchListItem) => {
      navigation.navigate(routes.TOSS, { matchId: match.id, cupId: match.cup });
    },
    [navigation],
  );

  const onResumeMatch = useCallback(
    (match: MatchListItem) => {
      navigation.navigate(routes.LIVE_SCORING, {
        matchId: match.id,
        cupId: match.cup,
      });
    },
    [navigation],
  );

  const onResults = useCallback(
    (match: MatchListItem) => {
      navigation.navigate(routes.MATCH_RESULT, {
        matchId: match.id,
        cupId: match.cup,
      });
    },
    [navigation],
  );

  const onDeleteMatch = useCallback(
    (match: MatchListItem) => {
      const nameA = match.teamAName ?? 'Team A';
      const nameB = match.teamBName ?? 'Team B';
      Alert.alert(
        'Cancel fixture?',
        `Remove ${nameA} vs ${nameB} from the schedule?`,
        [
          { text: 'Keep', style: 'cancel' },
          {
            text: 'Cancel Match',
            style: 'destructive',
            onPress: async () => {
              setDeletingId(match.id);
              try {
                await CreatorMatchesApi.deleteMatch(match.id);
                removeMatchFromCaches(queryClient, match.cup, match.id);
              } catch (err) {
                Alert.alert('Could not cancel match', getErrorMessage(err));
              } finally {
                setDeletingId(null);
              }
            },
          },
        ],
      );
    },
    [queryClient],
  );

  const renderScoreItem = useCallback(
    ({ item }: { item: MatchListItem }) => (
      <ScoreMatchCard
        match={item}
        deleting={deletingId === item.id}
        onStart={onStartMatch}
        onResume={onResumeMatch}
        onResults={onResults}
        onDelete={onDeleteMatch}
      />
    ),
    [deletingId, onStartMatch, onResumeMatch, onResults, onDeleteMatch],
  );

  const renderList = useCallback(
    (key: ScoreTabKey) => {
      const data =
        key === 'live'
          ? liveMatches
          : key === 'upcoming'
          ? upcomingMatches
          : finishedMatches;
      const isLoading =
        key === 'live'
          ? liveQuery.isLoading
          : key === 'upcoming'
          ? upcomingQuery.isLoading
          : finishedQuery.isLoading;
      if (isLoading && data.length === 0) {
        return <ScoreHubSkeleton />;
      }
      const refreshing =
        isRefetching &&
        ((key === 'live' && index === 0) ||
          (key === 'upcoming' && index === 1) ||
          (key === 'finished' && index === 2));
      const emptyTitle =
        key === 'live'
          ? 'No live matches'
          : key === 'upcoming'
          ? 'No upcoming matches'
          : 'No completed matches';
      const emptySubtitle =
        createdCups.length === 0
          ? 'Create a tournament first to schedule and score matches.'
          : key === 'live'
          ? 'Start an upcoming fixture from the Upcoming tab to begin scoring.'
          : key === 'upcoming'
          ? 'Schedule a fixture to start the toss and live scoring.'
          : 'Completed match results and awards will show here.';

      return (
        <FlatList
          data={data}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor={Colors.indigo}
              onRefresh={onRefresh}
            />
          }
          renderItem={renderScoreItem}
          removeClippedSubviews
          maxToRenderPerBatch={8}
          windowSize={7}
          ListEmptyComponent={
            <EmptyState
              icon={
                key === 'live' ? (
                  <CircleDot
                    size={scale(34)}
                    color={Colors.indigo}
                    strokeWidth={1.8}
                  />
                ) : key === 'upcoming' ? (
                  <Calendar
                    size={scale(34)}
                    color={Colors.indigo}
                    strokeWidth={1.8}
                  />
                ) : (
                  <Trophy
                    size={scale(34)}
                    color={Colors.indigo}
                    strokeWidth={1.8}
                  />
                )
              }
              title={emptyTitle}
              subtitle={emptySubtitle}
              actionLabel={
                !firstCupId
                  ? 'Create Tournament'
                  : key === 'upcoming'
                  ? 'Schedule Match'
                  : key === 'live' && upcomingMatches.length > 0
                  ? 'Go to Upcoming'
                  : undefined
              }
              onAction={
                !firstCupId
                  ? () => navigation.navigate(routes.CREATE_TOURNAMENT)
                  : key === 'upcoming'
                  ? () =>
                      navigation.navigate(routes.SCHEDULE_MATCH, {
                        cupId: firstCupId,
                      })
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
      liveMatches,
      upcomingMatches,
      finishedMatches,
      liveQuery.isLoading,
      upcomingQuery.isLoading,
      finishedQuery.isLoading,
      isRefetching,
      index,
      createdCups.length,
      firstCupId,
      onRefresh,
      renderScoreItem,
      navigation,
    ],
  );

  const renderScene = useCallback(
    ({ route }: { route: ScoreRoute }) => renderList(route.key),
    [renderList],
  );

  const renderTabBar = useCallback(
    (props: React.ComponentProps<typeof TabBar<ScoreRoute>>) => (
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
          <Text style={styles.screenTitle}>Score</Text>
        </View>
        {firstCupId ? (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate(routes.SCHEDULE_MATCH, { cupId: firstCupId })
            }
            style={({ pressed }) => [
              styles.scheduleBtn,
              pressed && styles.scheduleBtnPressed,
            ]}
          >
            <CalendarPlus
              size={scale(14)}
              color={Colors.textOnLime}
              strokeWidth={2.4}
            />
            <Text style={styles.scheduleBtnText}>Schedule</Text>
          </Pressable>
        ) : null}
      </View>

      <TabView
        navigationState={{ index, routes: tabRoutes }}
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

export default CreatorScoreHubScreen;
