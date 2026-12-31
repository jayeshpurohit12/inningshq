import React, { memo, useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Award,
  CalendarPlus,
  GitBranch,
  MapPin,
  Pencil,
  Plus,
  Radio,
  Trophy,
  UserPlus,
} from 'lucide-react-native';
import BracketPreview from '../../../components/common/bracket-preview';
import EmptyState from '../../../components/common/empty-state';
import ErrorState from '../../../components/common/error-state';
import PointsTable from '../../../components/common/points-table';
import TeamCrest from '../../../components/common/team-crest';
import EditTournamentModal from '../../../components/creator/edit-tournament-modal';
import MatchCard from '../../../components/viewer/match-card';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import type { PlayoffFormat } from '../../../types/api';
import { getErrorMessage } from '../../../utils/error';

import { useCreatorTournamentScreen } from './hooks';
import styles from './styles';
import TournamentSkeleton from './skeleton/TournamentSkeleton';
import type { QuickActionProps, SectionKey } from './interfaces';
import routes from '../../../routes';

const FORMAT_LABELS: Record<PlayoffFormat, string> = {
  top4: 'Top 4 Playoffs',
  top3: 'Top 3 Playoffs',
  standard: 'Standard Semis',
  custom: 'Custom Bracket',
};

const SECTIONS: ReadonlyArray<{ key: SectionKey; label: string }> = [
  { key: 'standings', label: 'Standings' },
  { key: 'fixtures', label: 'Fixtures' },
  { key: 'results', label: 'Results' },
  { key: 'bracket', label: 'Bracket' },
];

const QuickActionTile = memo(
  ({ label, Icon, onPress, highlight, disabled }: QuickActionProps) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionTile,
        highlight && !disabled && styles.actionTileHighlight,
        disabled && styles.actionTileDisabled,
        pressed && !disabled && styles.actionTilePressed,
      ]}
    >
      <View
        style={[
          styles.actionIconWrap,
          highlight && !disabled && styles.actionIconHighlight,
          disabled && styles.actionIconDisabled,
        ]}
      >
        <Icon
          size={scale(16)}
          color={
            disabled
              ? Colors.textMuted
              : highlight
                ? Colors.lime
                : Colors.indigo
          }
          strokeWidth={2.3}
        />
      </View>
      <Text
        style={[styles.actionLabel, disabled && styles.actionLabelDisabled]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  ),
);

export const CreatorTournamentScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
    navigation,
    createdCups,
    selectedCupId,
    section,
    setSection,
    publishing,
    cup,
    cupQuery,
    teamMap,
    upcomingFixtures,
    finishedFixtures,
    liveCount,
    isChampionCrowned,
    statusLabel,
    isLoadingInitial,
    isRefetching,
    onRefresh,
    handlePublish,
    handleSelectCup,
    canEditRules,
    editOpen,
    handleOpenEdit,
    handleCloseEdit,
    handleSaveCup,
  } = useCreatorTournamentScreen();

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(16)),
    }),
    [insets.top],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Minimalist White Top Bar */}
      <View style={[styles.topBar, headerPadding]}>
        <View style={styles.topText}>
          <Text style={styles.topTitle}>Tournament</Text>
          <Text style={styles.topSub} numberOfLines={1}>
            {cup?.venue ?? 'Manage standings, fixtures & playoffs'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Create tournament"
          hitSlop={8}
          onPress={() => navigation.navigate(routes.CREATE_TOURNAMENT)}
          style={({ pressed }) => [
            styles.addBtn,
            pressed && styles.addBtnPressed,
          ]}
        >
          <Plus size={scale(18)} color={Colors.lime} strokeWidth={2.6} />
        </Pressable>
      </View>

      {/* Tournament Switcher Pills */}
      {createdCups.length > 1 ? (
        <View style={styles.switcherWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.switcherContent}
          >
            {createdCups.map(item => {
              const active = item.id === selectedCupId;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => handleSelectCup(item.id)}
                  style={[styles.cupPill, active && styles.cupPillActive]}
                >
                  <View
                    style={[
                      styles.cupDot,
                      item.status === 'published' && styles.cupDotPublished,
                    ]}
                  />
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
        <TournamentSkeleton />
      ) : !createdCups.length ? (
        <EmptyState
          icon={
            <Trophy size={scale(36)} color={Colors.indigo} strokeWidth={1.8} />
          }
          title="No tournaments yet"
          subtitle="Create your first tournament to add teams, schedule matches, and track live standings."
          actionLabel="Create Tournament"
          onAction={() => navigation.navigate(routes.CREATE_TOURNAMENT)}
        />
      ) : cupQuery.isError && !cup ? (
        <ErrorState
          title="Could not load tournament"
          message={getErrorMessage(cupQuery.error)}
          onRetry={onRefresh}
        />
      ) : cup ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor={Colors.indigo}
            />
          }
        >
          {/* Dark Indigo Broadcast Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroTop}>
              <TeamCrest
                name={cup.name}
                size={54}
                seed={cup.id}
                imageUri={cup.logo}
              />
              <View style={styles.heroInfo}>
                <View style={styles.heroBadgeRow}>
                  <View
                    style={[
                      styles.statusBadge,
                      liveCount > 0 &&
                      !isChampionCrowned &&
                      styles.statusBadgeLive,
                      isChampionCrowned && styles.statusBadgeChamp,
                    ]}
                  >
                    {liveCount > 0 && !isChampionCrowned ? (
                      <View style={styles.statusDot} />
                    ) : null}
                    <Text
                      style={[
                        styles.statusText,
                        liveCount > 0 &&
                        !isChampionCrowned &&
                        styles.statusTextLive,
                        isChampionCrowned && styles.statusTextChamp,
                      ]}
                    >
                      {statusLabel}
                    </Text>
                  </View>
                  {canEditRules ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Edit tournament info"
                      onPress={handleOpenEdit}
                      style={({ pressed }) => [
                        styles.editChip,
                        pressed && styles.editChipPressed,
                      ]}
                    >
                      <Pencil
                        size={scale(10)}
                        color={Colors.lime}
                        strokeWidth={2.4}
                      />
                      <Text style={styles.editChipText}>Edit</Text>
                    </Pressable>
                  ) : null}
                </View>
                <Text style={styles.heroTitle} numberOfLines={2}>
                  {cup.name}
                </Text>
                <View style={styles.heroVenueRow}>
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
            </View>

            <View style={styles.rulesRow}>
              <View style={styles.ruleChip}>
                <Text style={styles.ruleChipText}>{cup.overs} overs</Text>
              </View>
              <View style={styles.ruleChip}>
                <Text style={styles.ruleChipText}>{cup.size} / team</Text>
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

            <View style={styles.heroStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{cup.teams.length}</Text>
                <Text style={styles.statLabel}>Teams</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{cup.fixtures.length}</Text>
                <Text style={styles.statLabel}>Matches</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text
                  style={[
                    styles.statValue,
                    finishedFixtures.length > 0 && styles.statValueLime,
                  ]}
                >
                  {finishedFixtures.length}
                </Text>
                <Text style={styles.statLabel}>Done</Text>
              </View>
            </View>

            {isChampionCrowned ? (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate(routes.TOURNAMENT_COMPLETE, {
                    cupId: cup.id,
                  })
                }
                style={({ pressed }) => [
                  styles.heroCta,
                  pressed && styles.heroCtaPressed,
                ]}
              >
                <Trophy
                  size={scale(15)}
                  color={Colors.indigo}
                  strokeWidth={2.4}
                />
                <Text style={styles.heroCtaText}>View Champions & Awards</Text>
              </Pressable>
            ) : cup.status === 'draft' ? (
              <Pressable
                accessibilityRole="button"
                disabled={publishing}
                onPress={handlePublish}
                style={({ pressed }) => [
                  styles.heroCta,
                  pressed && styles.heroCtaPressed,
                ]}
              >
                {publishing ? (
                  <ActivityIndicator size="small" color={Colors.indigo} />
                ) : (
                  <>
                    <Radio
                      size={scale(15)}
                      color={Colors.indigo}
                      strokeWidth={2.4}
                    />
                    <Text style={styles.heroCtaText}>Publish Tournament</Text>
                  </>
                )}
              </Pressable>
            ) : null}
          </View>

          {/* 4-Tile Quick Actions */}
          <View style={styles.actionsRow}>
            <QuickActionTile
              label="Add Team"
              Icon={UserPlus}
              disabled={isChampionCrowned}
              onPress={() =>
                navigation.navigate(routes.ADD_TEAM, { cupId: cup.id })
              }
            />
            <QuickActionTile
              label="Schedule"
              Icon={CalendarPlus}
              disabled={isChampionCrowned}
              highlight={
                !isChampionCrowned &&
                upcomingFixtures.length === 0 &&
                cup.teams.length >= 2
              }
              onPress={() =>
                navigation.navigate(routes.SCHEDULE_MATCH, { cupId: cup.id })
              }
            />
            <QuickActionTile
              label="Playoffs"
              Icon={GitBranch}
              disabled={isChampionCrowned}
              onPress={() =>
                navigation.navigate(routes.PLAYOFF_FORMAT, { cupId: cup.id })
              }
            />
            <QuickActionTile
              label="Awards"
              Icon={Award}
              onPress={() =>
                isChampionCrowned
                  ? navigation.navigate(routes.TOURNAMENT_COMPLETE, {
                    cupId: cup.id,
                  })
                  : navigation.navigate(routes.STANDINGS, { cupId: cup.id })
              }
            />
          </View>

          {/* Segmented Section Tabs */}
          <View style={styles.segmentBar}>
            {SECTIONS.map(tab => {
              const active = section === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  accessibilityRole="tab"
                  accessibilityLabel={tab.label}
                  accessibilityState={{ selected: active }}
                  onPress={() => setSection(tab.key)}
                  style={[styles.segmentTab, active && styles.segmentTabActive]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      active && styles.segmentTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Standings Section — shared PointsTable component */}
          {section === 'standings' ? (
            <PointsTable
              rows={cup.standings}
              teamMap={teamMap}
              emptyTitle="No teams yet"
              emptySubtitle={
                isChampionCrowned
                  ? 'This tournament is completed and locked.'
                  : 'Add teams to build the league table and track qualification.'
              }
              emptyActionLabel={isChampionCrowned ? undefined : 'Add First Team'}
              onEmptyAction={
                isChampionCrowned
                  ? undefined
                  : () =>
                    navigation.navigate(routes.ADD_TEAM, { cupId: cup.id })
              }
            />
          ) : null}

          {/* Fixtures Section */}
          {section === 'fixtures' ? (
            upcomingFixtures.length === 0 ? (
              <View style={styles.card}>
                <View style={styles.emptySection}>
                  <Text style={styles.emptySectionTitle}>
                    {isChampionCrowned
                      ? 'Tournament completed'
                      : 'No upcoming fixtures'}
                  </Text>
                  <Text style={styles.emptySectionText}>
                    {isChampionCrowned
                      ? 'All matches are finished and this tournament is locked.'
                      : 'Schedule matches to kick off the tournament.'}
                  </Text>
                  {!isChampionCrowned ? (
                    <Pressable
                      onPress={() =>
                        navigation.navigate(routes.SCHEDULE_MATCH, {
                          cupId: cup.id,
                        })
                      }
                      style={styles.inlineBtn}
                    >
                      <Text style={styles.inlineBtnText}>Schedule Match</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ) : (
              <View style={styles.listGap}>
                {upcomingFixtures.map(f => (
                  <MatchCard
                    key={f.id}
                    teamAName={teamMap.get(f.a)?.name ?? `Team #${f.a}`}
                    teamBName={teamMap.get(f.b)?.name ?? `Team #${f.b}`}
                    stageLabel={f.bracketLabel}
                    status={f.status}
                    time={f.time}
                    venue={f.venue}
                    ctaLabel={f.status === 'live' ? 'Score' : 'Start'}
                    onPress={() =>
                      navigation.navigate(
                        f.status === 'live' ? routes.LIVE_SCORING : routes.TOSS,
                        { matchId: f.id, cupId: cup.id },
                      )
                    }
                  />
                ))}
              </View>
            )
          ) : null}

          {/* Results Section */}
          {section === 'results' ? (
            finishedFixtures.length === 0 ? (
              <View style={styles.card}>
                <View style={styles.emptySection}>
                  <Text style={styles.emptySectionTitle}>No results yet</Text>
                  <Text style={styles.emptySectionText}>
                    Completed matches and awards will appear here automatically.
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.listGap}>
                {finishedFixtures.map(f => (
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
                ))}
              </View>
            )
          ) : null}

          {/* Bracket Section */}
          {section === 'bracket' ? (
            <View>
              <BracketPreview format={cup.format} />
              {!isChampionCrowned ? (
                <View style={styles.bracketActions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      navigation.navigate(routes.PLAYOFF_FORMAT, {
                        cupId: cup.id,
                      })
                    }
                    style={({ pressed }) => [
                      styles.outlineBtn,
                      pressed && styles.outlineBtnPressed,
                    ]}
                  >
                    <GitBranch
                      size={scale(15)}
                      color={Colors.indigo}
                      strokeWidth={2.3}
                    />
                    <Text style={styles.outlineBtnText}>
                      Configure Playoff Format
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ) : null}
        </ScrollView>
      ) : null}

      {cup ? (
        <EditTournamentModal
          visible={editOpen}
          cup={cup}
          hasTeams={cup.teams.length > 0}
          onSave={handleSaveCup}
          onClose={handleCloseEdit}
        />
      ) : null}
    </View>
  );
};

export default CreatorTournamentScreen;
