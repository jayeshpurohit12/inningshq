import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react-native';
import { CreatorCupsApi } from '../../../apis/creator/cups';
import EmptyState from '../../../components/common/empty-state';
import StatusPill from '../../../components/common/status-pill';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import {
  hasTournamentStarted,
  isTournamentFinished,
} from '../../../constants/Tournament';
import {
  useCupDetailsQuery,
  useMeQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import type { Team } from '../../../types/api';
import { formatRoleLabel, formatRoleShort } from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import { removeTeamFromCupCache } from '../../../utils/queryCache';

import styles from './styles';
import CreatorTeamsSkeleton from './skeleton/CreatorTeamsSkeleton';
import type { Nav, TeamCardProps } from './interfaces';
import routes from '../../../routes';

const TeamCard = memo(
  ({
    team,
    players,
    expanded,
    locked,
    isFinished,
    deleting,
    onToggleExpand,
    onViewPlayer,
    onEditTeam,
    onViewFullSquad,
    onDelete,
  }: TeamCardProps) => {
    const captain = players.find(p => p.role === 'captain');
    const vice = players.find(p => p.role === 'vice');
    const leaders = [
      captain ? `C: ${captain.name}` : null,
      vice ? `VC: ${vice.name}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    return (
      <View style={styles.teamCard}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onToggleExpand(team.id)}
          style={({ pressed }) => [
            styles.teamTop,
            pressed && styles.teamTopPressed,
          ]}
        >
          <TeamCrest
            name={team.name}
            size={46}
            seed={team.id}
            imageUri={team.icon}
          />
          <View style={styles.teamInfo}>
            <Text style={styles.teamName} numberOfLines={1}>
              {team.name}
            </Text>
            <Text style={styles.leaderText} numberOfLines={1}>
              {leaders || 'No leaders assigned'}
            </Text>
          </View>
          <View style={styles.countPill}>
            <Users size={scale(11)} color={Colors.indigo} strokeWidth={2.3} />
            <Text style={styles.countText}>{players.length}</Text>
          </View>
          {expanded ? (
            <ChevronUp
              size={scale(18)}
              color={Colors.textMuted}
              strokeWidth={2.2}
            />
          ) : (
            <ChevronDown
              size={scale(18)}
              color={Colors.textMuted}
              strokeWidth={2.2}
            />
          )}
        </Pressable>

        {expanded ? (
          <View style={styles.rosterWrap}>
            {players.length > 0 ? (
              players.map((p, idx) => (
                <Pressable
                  key={p.id}
                  onPress={() => onViewPlayer(p.id)}
                  style={[
                    styles.playerRow,
                    idx === players.length - 1 && styles.playerRowLast,
                  ]}
                >
                  <TeamCrest name={p.name} size={32} seed={p.id} />
                  <View style={styles.playerBody}>
                    <Text style={styles.playerName} numberOfLines={1}>
                      {p.name}
                    </Text>
                    <Text style={styles.playerRole}>
                      {formatRoleLabel(p.role)}
                    </Text>
                  </View>
                  <StatusPill
                    label={formatRoleShort(p.role)}
                    tone={
                      p.role === 'captain'
                        ? 'lime'
                        : p.role === 'vice'
                          ? 'indigo'
                          : 'muted'
                    }
                  />
                  <ChevronRight
                    size={scale(15)}
                    color={Colors.textMuted}
                    strokeWidth={2}
                  />
                </Pressable>
              ))
            ) : (
              <Text style={styles.emptyPlayers}>No players in this team.</Text>
            )}
          </View>
        ) : null}

        <View style={styles.actionBar}>
          {!isFinished ? (
            <>
              <Pressable
                onPress={() => onEditTeam(team.id)}
                style={({ pressed }) => [
                  styles.actionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
              >
                <Pencil
                  size={scale(13)}
                  color={Colors.indigo}
                  strokeWidth={2.2}
                />
                <Text style={styles.actionText}>Edit</Text>
              </Pressable>
              <View style={styles.actionDivider} />
            </>
          ) : null}
          <Pressable
            onPress={onViewFullSquad}
            style={({ pressed }) => [
              styles.actionBtn,
              pressed && styles.actionBtnPressed,
            ]}
          >
            <Users size={scale(14)} color={Colors.indigo} strokeWidth={2.2} />
            <Text style={styles.actionText}>Squad</Text>
          </Pressable>
          {!locked && !isFinished ? (
            <>
              <View style={styles.actionDivider} />
              <Pressable
                disabled={deleting}
                onPress={() => onDelete(team)}
                style={({ pressed }) => [
                  styles.actionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color={Colors.wicket} />
                ) : (
                  <>
                    <Trash2
                      size={scale(14)}
                      color={Colors.wicket}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.deleteText}>Remove</Text>
                  </>
                )}
              </Pressable>
            </>
          ) : null}
        </View>
      </View>
    );
  },
);

export const CreatorTeamsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const queryClient = useQueryClient();
  const { data: me, isLoading: loadingMe, refetch: refetchMe } = useMeQuery();
  const createdCups = useMemo(() => me?.created ?? [], [me?.created]);

  const [selectedCupId, setSelectedCupId] = useState<number | null>(null);
  const [expandedTeamId, setExpandedTeamId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const activeCupSummary = useMemo(
    () =>
      createdCups.find(c => c.id === selectedCupId) ?? createdCups[0] ?? null,
    [createdCups, selectedCupId],
  );
  const activeCupId = activeCupSummary?.id;

  const {
    data: cup,
    isLoading: loadingCup,
    refetch: refetchCup,
  } = useCupDetailsQuery(activeCupId);

  const teams = useMemo(() => cup?.teams ?? [], [cup?.teams]);
  const playersByTeam = useMemo(() => {
    const map = new Map<
      number,
      typeof cup extends undefined ? never : NonNullable<typeof cup>['players']
    >();
    for (const p of cup?.players ?? []) {
      const list = map.get(p.team) ?? [];
      list.push(p);
      map.set(p.team, list);
    }
    return map;
  }, [cup?.players]);

  const isFinished =
    isTournamentFinished(cup) || Boolean(activeCupSummary?.isFinished);
  const locked = hasTournamentStarted(cup?.fixtures) || isFinished;

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(16)),
    }),
    [insets.top],
  );

  const { refreshing: isRefetching, onRefresh } = usePullToRefresh(() =>
    activeCupId ? [refetchMe(), refetchCup()] : [refetchMe()],
  );

  const onToggleExpand = useCallback((teamId: number) => {
    setExpandedTeamId(prev => (prev === teamId ? null : teamId));
  }, []);

  const onViewPlayer = useCallback(
    (playerId: number) => {
      if (!activeCupId) return;
      navigation.navigate(routes.PLAYER_PROFILE, {
        cupId: activeCupId,
        playerId,
      });
    },
    [activeCupId, navigation],
  );

  const onEditTeam = useCallback(
    (teamId: number) => {
      if (!activeCupId) return;
      navigation.navigate(routes.ADD_TEAM, { cupId: activeCupId, teamId });
    },
    [activeCupId, navigation],
  );

  const onViewFullSquad = useCallback(() => {
    if (!activeCupId) return;
    navigation.navigate(routes.TEAMS, { cupId: activeCupId });
  }, [activeCupId, navigation]);

  const onDeleteTeam = useCallback(
    (team: Team) => {
      if (!activeCupId) return;
      Alert.alert(
        'Remove team?',
        `Delete ${team.name} and its registered players from this tournament?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: async () => {
              setDeletingId(team.id);
              try {
                await CreatorCupsApi.deleteTeam(activeCupId, team.id);
                if (expandedTeamId === team.id) setExpandedTeamId(null);
                removeTeamFromCupCache(queryClient, activeCupId, team.id);
              } catch (err) {
                Alert.alert('Could not remove team', getErrorMessage(err));
              } finally {
                setDeletingId(null);
              }
            },
          },
        ],
      );
    },
    [activeCupId, expandedTeamId, queryClient],
  );

  const renderTeam = useCallback(
    ({ item }: { item: Team }) => (
      <TeamCard
        team={item}
        players={playersByTeam.get(item.id) ?? []}
        expanded={expandedTeamId === item.id}
        locked={locked}
        isFinished={isFinished}
        deleting={deletingId === item.id}
        onToggleExpand={onToggleExpand}
        onViewPlayer={onViewPlayer}
        onEditTeam={onEditTeam}
        onViewFullSquad={onViewFullSquad}
        onDelete={onDeleteTeam}
      />
    ),
    [
      playersByTeam,
      expandedTeamId,
      locked,
      isFinished,
      deletingId,
      onToggleExpand,
      onViewPlayer,
      onEditTeam,
      onViewFullSquad,
      onDeleteTeam,
    ],
  );

  const isLoading = loadingMe || (Boolean(activeCupId) && loadingCup && !cup);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Minimalist Top Header */}
      <View style={[styles.topHeader, headerPadding]}>
        <View style={styles.titleGroup}>
          <Text style={styles.eyebrow}>INNINGS HQ</Text>
          <Text style={styles.screenTitle}>Teams</Text>
        </View>
        {activeCupId && !isFinished ? (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate(routes.ADD_TEAM, { cupId: activeCupId })
            }
            style={({ pressed }) => [
              styles.addBtn,
              pressed && styles.addBtnPressed,
            ]}
          >
            <Plus
              size={scale(15)}
              color={Colors.textOnLime}
              strokeWidth={2.8}
            />
            <Text style={styles.addBtnText}>Add Team</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Tournament Switcher (shown when creator manages 2+ tournaments) */}
      {createdCups.length > 1 ? (
        <View style={styles.switcherWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.switcherRow}
          >
            {createdCups.map(c => {
              const active = c.id === activeCupId;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => {
                    setSelectedCupId(c.id);
                    setExpandedTeamId(null);
                  }}
                  style={[styles.cupChip, active && styles.cupChipActive]}
                >
                  <TeamCrest
                    name={c.name}
                    size={22}
                    seed={c.id}
                    imageUri={c.logo}
                  />
                  <Text
                    style={[
                      styles.cupChipText,
                      active && styles.cupChipTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {c.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {isLoading ? (
        <CreatorTeamsSkeleton />
      ) : !activeCupId ? (
        <EmptyState
          icon={
            <Trophy size={scale(34)} color={Colors.indigo} strokeWidth={1.8} />
          }
          title="No tournament yet"
          subtitle="Create a tournament first to start registering teams and squads."
          actionLabel="Create Tournament"
          onAction={() => navigation.navigate(routes.CREATE_TOURNAMENT)}
        />
      ) : (
        <FlatList
          data={teams}
          keyExtractor={item => String(item.id)}
          renderItem={renderTeam}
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
            <View style={styles.summaryCard}>
              <TeamCrest
                name={activeCupSummary.name}
                size={42}
                seed={activeCupSummary.id}
                imageUri={activeCupSummary.logo}
              />
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryName} numberOfLines={1}>
                  {activeCupSummary.name}
                </Text>
                <View style={styles.summaryMetaRow}>
                  <View
                    style={[
                      styles.statusDot,
                      activeCupSummary.status === 'published'
                        ? styles.statusDotPublished
                        : styles.statusDotDraft,
                    ]}
                  />
                  <Text style={styles.summaryMeta}>
                    {teams.length} {teams.length === 1 ? 'team' : 'teams'} ·{' '}
                    {cup?.size ?? 11} players/squad
                  </Text>
                </View>
              </View>
              {locked ? (
                <View style={styles.lockPill}>
                  <Lock
                    size={scale(11)}
                    color={Colors.warning}
                    strokeWidth={2.4}
                  />
                  <Text style={styles.lockText}>
                    {isFinished ? 'Completed' : 'Locked'}
                  </Text>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={
                <Users
                  size={scale(34)}
                  color={Colors.indigo}
                  strokeWidth={1.8}
                />
              }
              title="No teams added yet"
              subtitle={
                isFinished
                  ? 'This tournament is completed and locked.'
                  : 'Register squads with captains, vice-captains, and player phone numbers.'
              }
              actionLabel={isFinished ? undefined : 'Add First Team'}
              onAction={
                isFinished
                  ? undefined
                  : () =>
                    navigation.navigate(routes.ADD_TEAM, {
                      cupId: activeCupId,
                    })
              }
            />
          }
        />
      )}
    </View>
  );
};

export default CreatorTeamsScreen;
