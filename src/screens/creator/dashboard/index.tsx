import React, { memo, useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StatusBar,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  BarChart3,
  CalendarPlus,
  ChevronRight,
  Eye,
  Plus,
  Trophy,
  Users,
} from 'lucide-react-native';
import EmptyState from '../../../components/common/empty-state';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { useAuthActions } from '../../../context/AuthContext';
import {
  useLiveMatchesQuery,
  useMeQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import type { PlayoffFormat } from '../../../types/api';
import { formatInningsScore, teamInitials } from '../../../utils/cricket';
import styles from './styles';
import DashboardSkeleton from './skeleton/DashboardSkeleton';
import type {
  CreatedCupItem,
  CupCardProps,
  LiveStripProps,
  Nav,
} from './interfaces';
import routes from '../../../routes';

const FORMAT_LABELS: Record<PlayoffFormat, string> = {
  top4: 'Top 4 Playoffs',
  top3: 'Top 3 Playoffs',
  standard: 'Semis 1v4 · 2v3',
  custom: 'Custom Bracket',
};

const CupCard = memo(
  ({
    item,
    onOpenFormat,
    onOpenTeams,
    onOpenSchedule,
    onOpenManage,
    onOpenComplete,
  }: CupCardProps) => {
    const isFinished = Boolean(item.isFinished);
    const isPublished = item.status === 'published';

    return (
      <View style={styles.cupCard}>
        <Pressable
          onPress={() =>
            isFinished ? onOpenComplete(item.id) : onOpenFormat(item.id)
          }
          style={({ pressed }) => [
            styles.cupTop,
            pressed && styles.cupTopPressed,
          ]}
        >
          <TeamCrest
            name={item.name}
            size={44}
            seed={item.id}
            imageUri={item.logo}
          />
          <View style={styles.cupInfo}>
            <Text style={styles.cupName} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.statusDot,
                  isFinished
                    ? styles.statusDotCompleted
                    : isPublished
                      ? styles.statusDotPublished
                      : styles.statusDotDraft,
                ]}
              />
              <Text style={styles.metaText} numberOfLines={1}>
                {isFinished
                  ? 'Completed'
                  : isPublished
                    ? 'Published'
                    : 'Draft'}{' '}
                · {FORMAT_LABELS[item.format]}
              </Text>
            </View>
          </View>
          <ChevronRight
            size={scale(18)}
            color={Colors.textMuted}
            strokeWidth={2.2}
          />
        </Pressable>

        <View style={styles.actionBar}>
          {!isFinished ? (
            <>
              <Pressable
                onPress={() => onOpenTeams(item.id)}
                style={({ pressed }) => [
                  styles.actionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
              >
                <Users
                  size={scale(14)}
                  color={Colors.indigo}
                  strokeWidth={2.1}
                />
                <Text style={styles.actionText}>Teams</Text>
              </Pressable>
              <View style={styles.actionDivider} />
              <Pressable
                onPress={() => onOpenSchedule(item.id)}
                style={({ pressed }) => [
                  styles.actionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
              >
                <CalendarPlus
                  size={scale(14)}
                  color={Colors.indigo}
                  strokeWidth={2.1}
                />
                <Text style={styles.actionText}>Schedule</Text>
              </Pressable>
              <View style={styles.actionDivider} />
            </>
          ) : (
            <>
              <Pressable
                onPress={() => onOpenComplete(item.id)}
                style={({ pressed }) => [
                  styles.actionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
              >
                <Trophy
                  size={scale(14)}
                  color={Colors.indigo}
                  strokeWidth={2.1}
                />
                <Text style={styles.actionText}>Awards</Text>
              </Pressable>
              <View style={styles.actionDivider} />
            </>
          )}
          <Pressable
            onPress={() => onOpenManage(item.id)}
            style={({ pressed }) => [
              styles.actionBtn,
              pressed && styles.actionBtnPressed,
            ]}
          >
            <BarChart3
              size={scale(14)}
              color={Colors.indigo}
              strokeWidth={2.1}
            />
            <Text style={styles.actionText}>Standings</Text>
          </Pressable>
        </View>
      </View>
    );
  },
);

const LiveStrip = memo(({ match, onScore }: LiveStripProps) => {
  const inn = match.state?.innings?.at(-1);
  const labelA = match.teamAName ? teamInitials(match.teamAName) : 'A';
  const labelB = match.teamBName ? teamInitials(match.teamBName) : 'B';
  const score = inn ? formatInningsScore(inn) : 'In progress';

  return (
    <Pressable
      onPress={() => onScore(match.id, match.cup)}
      style={({ pressed }) => [
        styles.liveBanner,
        pressed && styles.liveBannerPressed,
      ]}
    >
      <View style={styles.liveDot} />
      <View style={styles.liveBody}>
        <Text style={styles.liveMeta}>
          LIVE NOW · {match.cupName ?? 'Match'}
        </Text>
        <Text style={styles.liveTitle} numberOfLines={1}>
          {labelA} vs {labelB} · {score}
        </Text>
      </View>
      <View style={styles.liveAction}>
        <Text style={styles.liveActionText}>Score</Text>
        <ChevronRight size={scale(15)} color={Colors.live} strokeWidth={2.4} />
      </View>
    </Pressable>
  );
});

export const DashboardScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { toggleMode } = useAuthActions();
  const { data: me, isLoading, refetch } = useMeQuery();
  const { data: liveMatches, refetch: refetchLive } = useLiveMatchesQuery();

  const cups = useMemo(() => me?.created ?? [], [me?.created]);

  const { publishedCount, draftCount, activeLiveMatch } = useMemo(() => {
    let published = 0;
    let draft = 0;
    const ownedIds = new Set<number>();
    for (const c of cups) {
      ownedIds.add(c.id);
      if (c.status === 'published') published += 1;
      else draft += 1;
    }
    const live = (liveMatches ?? []).find(m => ownedIds.has(m.cup)) ?? null;
    return {
      publishedCount: published,
      draftCount: draft,
      activeLiveMatch: live,
    };
  }, [cups, liveMatches]);

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(16)),
    }),
    [insets.top],
  );

  const { refreshing: isRefetching, onRefresh } = usePullToRefresh(() => [
    refetch(),
    refetchLive(),
  ]);

  const onOpenFormat = useCallback(
    (cupId: number) => navigation.navigate(routes.PLAYOFF_FORMAT, { cupId }),
    [navigation],
  );
  const onOpenTeams = useCallback(
    (cupId: number) => navigation.navigate(routes.ADD_TEAM, { cupId }),
    [navigation],
  );
  const onOpenSchedule = useCallback(
    (cupId: number) => navigation.navigate(routes.SCHEDULE_MATCH, { cupId }),
    [navigation],
  );
  const onOpenManage = useCallback(
    (cupId: number) => navigation.navigate(routes.STANDINGS, { cupId }),
    [navigation],
  );
  const onOpenComplete = useCallback(
    (cupId: number) =>
      navigation.navigate(routes.TOURNAMENT_COMPLETE, { cupId }),
    [navigation],
  );
  const onScoreLive = useCallback(
    (matchId: number, cupId: number) =>
      navigation.navigate(routes.LIVE_SCORING, { matchId, cupId }),
    [navigation],
  );

  const renderCup = useCallback(
    ({ item }: { item: CreatedCupItem }) => (
      <CupCard
        item={item}
        onOpenFormat={onOpenFormat}
        onOpenTeams={onOpenTeams}
        onOpenSchedule={onOpenSchedule}
        onOpenManage={onOpenManage}
        onOpenComplete={onOpenComplete}
      />
    ),
    [onOpenFormat, onOpenTeams, onOpenSchedule, onOpenManage, onOpenComplete],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Minimalist Top Bar */}
      <View style={[styles.topHeader, headerPadding]}>
        <View style={styles.brandRow}>
          <View style={styles.logoMark}>
            <View style={styles.logoSlash} />
            <View style={styles.logoSlash} />
            <View style={styles.logoSlash} />
          </View>
          <View>
            <Text style={styles.brandCaption}>INNINGS HQ</Text>
            <Text style={styles.screenTitle}>Dashboard</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Switch to Viewer mode"
          onPress={toggleMode}
          style={({ pressed }) => [
            styles.modeChip,
            pressed && styles.modeChipPressed,
          ]}
        >
          <Eye size={scale(14)} color={Colors.indigo} strokeWidth={2.2} />
          <Text style={styles.modeText}>Viewer</Text>
        </Pressable>
      </View>

      {isLoading && !me ? (
        <DashboardSkeleton />
      ) : (
        <FlatList
          data={cups}
          keyExtractor={item => String(item.id)}
          renderItem={renderCup}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              tintColor={Colors.indigo}
              onRefresh={onRefresh}
            />
          }
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              {/* Focused Primary Action Card */}
              <Animated.View
                entering={FadeInDown.duration(260)}
                style={styles.heroCard}
              >
                <View style={styles.heroTextWrap}>
                  <Text style={styles.heroTitle}>New tournament</Text>
                  <Text style={styles.heroSub}>
                    Squads, playoffs, fixtures & live scoring.
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigation.navigate(routes.CREATE_TOURNAMENT)}
                  style={({ pressed }) => [
                    styles.createBtn,
                    pressed && styles.createBtnPressed,
                  ]}
                >
                  <Plus
                    size={scale(16)}
                    color={Colors.textOnLime}
                    strokeWidth={2.8}
                  />
                  <Text style={styles.createBtnText}>Create</Text>
                </Pressable>
              </Animated.View>

              {/* Compact Real-Data Summary Strip */}
              {cups.length > 0 ? (
                <View style={styles.statsStrip}>
                  <View style={styles.statCell}>
                    <Text style={styles.statValue}>{cups.length}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statCell}>
                    <Text style={styles.statValue}>{publishedCount}</Text>
                    <Text style={styles.statLabel}>Published</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statCell}>
                    <Text style={styles.statValue}>{draftCount}</Text>
                    <Text style={styles.statLabel}>Drafts</Text>
                  </View>
                </View>
              ) : null}

              {/* Live Match Shortcut (only when one of creator's matches is live) */}
              {activeLiveMatch ? (
                <LiveStrip match={activeLiveMatch} onScore={onScoreLive} />
              ) : null}

              {cups.length > 0 ? (
                <View style={styles.sectionRow}>
                  <Text style={styles.sectionTitle}>Your Tournaments</Text>
                  <Text style={styles.sectionCount}>{cups.length}</Text>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={
                <Trophy
                  size={scale(34)}
                  color={Colors.indigo}
                  strokeWidth={1.8}
                />
              }
              title="No tournaments yet"
              subtitle="Create your first tournament to register squads, schedule matches, and score live."
              actionLabel="Create Tournament"
              onAction={() => navigation.navigate(routes.CREATE_TOURNAMENT)}
            />
          }
        />
      )}
    </View>
  );
};

export default DashboardScreen;
