import React, { memo, useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Award,
  ChevronRight,
  CircleDot,
  Shield,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react-native';
import ErrorState from '../../../components/common/error-state';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { formatMatchDate, formatRoleLabel } from '../../../utils/cricket';

import { usePlayerProfileScreen } from './hooks';
import PlayerProfileSkeleton from './skeleton/PlayerProfileSkeleton';
import styles from './styles';
import type { Props, RecentMatchCardProps, StatCellProps } from './interfaces';

const STAGE_LABEL = {
  league: 'League',
  semi: 'Semi-Final',
  final: 'Final',
} as const;

const StatCell = memo(
  ({ label, value, highlight = false, subtle = false }: StatCellProps) => (
    <View
      style={[
        styles.kpiCell,
        highlight && styles.kpiCellHighlight,
        subtle && styles.kpiCellSubtle,
      ]}
    >
      <Text
        style={[
          styles.kpiValue,
          highlight && styles.kpiValueHighlight,
          subtle && styles.kpiValueSubtle,
        ]}
        numberOfLines={1}
      >
        {value}
      </Text>
      <Text
        style={[styles.kpiLabel, highlight && styles.kpiLabelHighlight]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  ),
);

const RecentMatchCard = memo(
  ({ match, isLast, onPress }: RecentMatchCardProps) => {
    const isWin = match.result === 'W';
    const isLoss = match.result === 'L';
    const metaParts = [
      STAGE_LABEL[match.stage],
      match.time ? formatMatchDate(match.time) : null,
    ].filter(Boolean);

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open match vs ${match.opponentName}`}
        onPress={() => onPress(match.matchId)}
        style={({ pressed }) => [
          styles.matchRow,
          isLast && styles.matchRowLast,
          pressed && styles.matchRowPressed,
        ]}
      >
        <View
          style={[
            styles.formPill,
            isWin && styles.formPillW,
            isLoss && styles.formPillL,
          ]}
        >
          <Text
            style={[
              styles.formPillText,
              isWin && styles.formPillTextW,
              isLoss && styles.formPillTextL,
            ]}
          >
            {match.result}
          </Text>
        </View>

        <View style={styles.matchBody}>
          <View style={styles.matchTitleRow}>
            <Text style={styles.matchOpponent} numberOfLines={1}>
              vs {match.opponentName}
            </Text>
          </View>
          <Text style={styles.matchStage} numberOfLines={1}>
            {metaParts.join(' · ')}
          </Text>
          <View style={styles.matchLines}>
            {match.bat ? (
              <Text style={styles.matchPerf}>
                Bat {match.bat.runs}
                {match.bat.notOut ? '*' : ''} ({match.bat.balls})
              </Text>
            ) : null}
            {match.bowl ? (
              <Text style={styles.matchPerf}>
                Bowl {match.bowl.wickets}/{match.bowl.runs} ({match.bowl.overs})
              </Text>
            ) : null}
            {match.fielding > 0 ? (
              <Text style={styles.matchPerf}>Fld {match.fielding}</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.matchMvpCol}>
          <Text style={styles.matchMvp}>{match.mvpPoints}</Text>
          <Text style={styles.matchMvpLbl}>MVP</Text>
        </View>
        <ChevronRight
          size={scale(15)}
          color={Colors.textMuted}
          strokeWidth={2.2}
        />
      </Pressable>
    );
  },
);

export const PlayerProfileScreen: React.FC<Props> = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const {
    profile,
    derived,
    isLoading,
    isError,
    isRefetching,
    errorMessage,
    handleRefresh,
    handleOpenMatch,
  } = usePlayerProfileScreen({ route, navigation });

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(14)),
    }),
    [insets.top],
  );

  const hasMilestones = Boolean(
    derived &&
      (derived.batting.hundreds > 0 ||
        derived.batting.fifties > 0 ||
        derived.batting.thirties > 0 ||
        derived.batting.ducks > 0),
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Minimalist White Top Bar */}
      <View style={[styles.topBar, headerPadding]}>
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
          <ArrowLeft size={scale(18)} color={Colors.indigo} strokeWidth={2.2} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.headerEyebrow} numberOfLines={1}>
            {profile?.cupName ?? 'Tournament'}
          </Text>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Player Profile
          </Text>
        </View>
      </View>

      {isLoading ? (
        <PlayerProfileSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load player"
          message={errorMessage}
          onRetry={handleRefresh}
        />
      ) : profile && derived ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={Colors.indigo}
            />
          }
        >
          {/* Dark Indigo Player Hero Card */}
          <View style={styles.heroOuter}>
            <LinearGradient
              colors={[Colors.indigoDeep, Colors.indigo, Colors.indigoMid]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroInner}>
              <View style={styles.heroTop}>
                <View style={styles.heroAvatarRing}>
                  <TeamCrest
                    name={profile.name}
                    size={scale(66)}
                    seed={profile.id}
                  />
                </View>
                <View style={styles.heroInfo}>
                  <Text style={styles.heroName} numberOfLines={2}>
                    {profile.name}
                  </Text>
                  <View style={styles.heroTeamRow}>
                    <TeamCrest
                      name={profile.teamName}
                      size={scale(18)}
                      seed={profile.team}
                      imageUri={profile.teamIcon}
                    />
                    <Text style={styles.heroTeam} numberOfLines={1}>
                      {profile.teamName}
                    </Text>
                  </View>
                  <View style={styles.heroBadges}>
                    <View
                      style={[
                        styles.roleChip,
                        profile.role === 'captain' && styles.roleChipLime,
                      ]}
                    >
                      {profile.role === 'captain' ? (
                        <Trophy
                          size={scale(11)}
                          color={Colors.indigo}
                          strokeWidth={2.5}
                        />
                      ) : null}
                      <Text
                        style={[
                          styles.roleChipText,
                          profile.role === 'captain' && styles.roleChipTextDark,
                        ]}
                      >
                        {formatRoleLabel(profile.role)}
                      </Text>
                    </View>
                    {derived.genderLabel ? (
                      <View style={styles.roleChip}>
                        <Text style={styles.roleChipText}>
                          {derived.genderLabel}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>

              <View style={styles.heroStats}>
                <View style={styles.heroStatItem}>
                  <Text style={styles.heroStatValue}>
                    {profile.stats.matches}
                  </Text>
                  <Text style={styles.heroStatLabel}>Matches</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStatItem}>
                  <Text style={[styles.heroStatValue, styles.heroStatLime]}>
                    {profile.stats.batting.runs}
                  </Text>
                  <Text style={styles.heroStatLabel}>Runs</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStatItem}>
                  <Text style={styles.heroStatValue}>
                    {profile.stats.bowling.wickets}
                  </Text>
                  <Text style={styles.heroStatLabel}>Wickets</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStatItem}>
                  <Text style={[styles.heroStatValue, styles.heroStatLime]}>
                    {derived.mvp.total}
                  </Text>
                  <Text style={styles.heroStatLabel}>MVP</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Batting Statistics */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <View style={styles.cardIconBox}>
                  <Swords
                    size={scale(15)}
                    color={Colors.indigo}
                    strokeWidth={2.3}
                  />
                </View>
                <Text style={styles.cardTitle}>Batting</Text>
              </View>
              <View style={styles.cardMetaPill}>
                <Text style={styles.cardMetaText}>
                  {derived.batting.inns} Inns · {derived.batting.notOuts} NO
                </Text>
              </View>
            </View>

            <View style={styles.kpiRow}>
              <StatCell
                label="Runs"
                value={profile.stats.batting.runs}
                highlight
              />
              <StatCell label="Avg" value={derived.batting.avg} />
              <StatCell label="SR" value={derived.batting.sr} />
              <StatCell label="HS" value={derived.batting.highestLabel} />
            </View>

            <View style={styles.kpiRow}>
              <StatCell
                label="Balls"
                value={profile.stats.batting.balls}
                subtle
              />
              <StatCell label="4s" value={profile.stats.batting.fours} subtle />
              <StatCell label="6s" value={profile.stats.batting.sixes} subtle />
              <StatCell
                label="Outs"
                value={profile.stats.batting.outs}
                subtle
              />
            </View>

            {profile.stats.batting.runs > 0 ? (
              <View style={styles.barWrap}>
                <View style={styles.barLabelRow}>
                  <Text style={styles.barLabel}>Boundary Runs Share</Text>
                  <Text style={styles.barValue}>
                    {derived.batting.boundaryPct}%
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.segLime,
                      { flex: Math.max(derived.batting.boundaryPct, 0.01) },
                    ]}
                  />
                  <View
                    style={[
                      styles.segIndigo,
                      { flex: Math.max(derived.batting.runningPct, 0.01) },
                    ]}
                  />
                </View>
              </View>
            ) : null}

            {hasMilestones ? (
              <View style={styles.milestoneRow}>
                {derived.batting.hundreds > 0 ? (
                  <View style={styles.milestoneChip}>
                    <Text style={styles.milestoneChipText}>
                      100s · {derived.batting.hundreds}
                    </Text>
                  </View>
                ) : null}
                {derived.batting.fifties > 0 ? (
                  <View style={styles.milestoneChip}>
                    <Text style={styles.milestoneChipText}>
                      50s · {derived.batting.fifties}
                    </Text>
                  </View>
                ) : null}
                {derived.batting.thirties > 0 ? (
                  <View style={styles.milestoneChip}>
                    <Text style={styles.milestoneChipText}>
                      30s · {derived.batting.thirties}
                    </Text>
                  </View>
                ) : null}
                {derived.batting.ducks > 0 ? (
                  <View
                    style={[styles.milestoneChip, styles.milestoneChipWarn]}
                  >
                    <Text
                      style={[
                        styles.milestoneChipText,
                        styles.milestoneChipWarnText,
                      ]}
                    >
                      Ducks · {derived.batting.ducks}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>

          {/* Bowling Statistics */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <View style={styles.cardIconBox}>
                  <CircleDot
                    size={scale(15)}
                    color={Colors.indigo}
                    strokeWidth={2.3}
                  />
                </View>
                <Text style={styles.cardTitle}>Bowling</Text>
              </View>
              <View style={styles.cardMetaPill}>
                <Text style={styles.cardMetaText}>
                  {derived.bowling.inns} Inns
                  {derived.bowling.fiveWickets > 0
                    ? ` · ${derived.bowling.fiveWickets}×5W`
                    : ''}
                  {derived.bowling.threeWickets > 0
                    ? ` · ${derived.bowling.threeWickets}×3W`
                    : ''}
                </Text>
              </View>
            </View>

            <View style={styles.kpiRow}>
              <StatCell
                label="Wkts"
                value={profile.stats.bowling.wickets}
                highlight
              />
              <StatCell label="Best" value={derived.bowling.bestLabel} />
              <StatCell label="Econ" value={derived.bowling.econ} />
              <StatCell label="Avg" value={derived.bowling.avg} />
            </View>

            <View style={styles.kpiRow}>
              <StatCell
                label="Overs"
                value={profile.stats.bowling.overs}
                subtle
              />
              <StatCell
                label="Balls"
                value={profile.stats.bowling.balls}
                subtle
              />
              <StatCell
                label="Runs"
                value={profile.stats.bowling.runs}
                subtle
              />
              <StatCell label="SR" value={derived.bowling.sr} subtle />
            </View>
          </View>

          {/* Fielding Breakdown */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <View style={styles.cardIconBox}>
                  <Shield
                    size={scale(15)}
                    color={Colors.indigo}
                    strokeWidth={2.3}
                  />
                </View>
                <Text style={styles.cardTitle}>Fielding</Text>
              </View>
              <View style={styles.cardMetaPill}>
                <Text style={styles.cardMetaText}>
                  {derived.fielding.total} Total
                </Text>
              </View>
            </View>

            {derived.fielding.hasBreakdown ? (
              <View style={styles.kpiRow}>
                <StatCell
                  label="Catches"
                  value={derived.fielding.catches}
                  subtle
                />
                <StatCell
                  label="Run Outs"
                  value={derived.fielding.runOuts}
                  subtle
                />
                <StatCell
                  label="Stumpings"
                  value={derived.fielding.stumpings}
                  subtle
                />
                <StatCell
                  label="Total"
                  value={derived.fielding.total}
                  highlight
                />
              </View>
            ) : (
              <View style={styles.kpiRow}>
                <StatCell
                  label="Dismissals"
                  value={derived.fielding.total}
                  highlight
                />
              </View>
            )}
          </View>

          {/* MVP Impact Breakdown */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <View style={styles.cardIconBox}>
                  <Sparkles
                    size={scale(15)}
                    color={Colors.indigo}
                    strokeWidth={2.3}
                  />
                </View>
                <Text style={styles.cardTitle}>MVP Impact</Text>
              </View>
              <View style={styles.mvpHeaderRight}>
                <Text style={styles.mvpBig}>{derived.mvp.total}</Text>
                <Text style={styles.mvpUnit}>pts</Text>
              </View>
            </View>

            {derived.mvp.total > 0 ? (
              <View style={styles.barTrack}>
                {derived.mvp.bat > 0 ? (
                  <View
                    style={[styles.segIndigo, { flex: derived.mvp.batShare }]}
                  />
                ) : null}
                {derived.mvp.bowl > 0 ? (
                  <View
                    style={[styles.segLime, { flex: derived.mvp.bowlShare }]}
                  />
                ) : null}
                {derived.mvp.field > 0 ? (
                  <View
                    style={[
                      styles.segSuccess,
                      { flex: derived.mvp.fieldShare },
                    ]}
                  />
                ) : null}
              </View>
            ) : (
              <View style={styles.barTrack}>
                <View style={styles.segMuted} />
              </View>
            )}

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.segIndigo]} />
                <Text style={styles.legendText}>Bat · {derived.mvp.bat}</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.segLime]} />
                <Text style={styles.legendText}>Bowl · {derived.mvp.bowl}</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.segSuccess]} />
                <Text style={styles.legendText}>
                  Field · {derived.mvp.field}
                </Text>
              </View>
            </View>
          </View>

          {/* Recent Match Form */}
          {derived.recentMatches.length > 0 ? (
            <View style={styles.cardFlush}>
              <View style={styles.cardHeaderFlush}>
                <View style={styles.cardTitleRow}>
                  <View style={styles.cardIconBox}>
                    <Award
                      size={scale(15)}
                      color={Colors.indigo}
                      strokeWidth={2.3}
                    />
                  </View>
                  <Text style={styles.cardTitle}>Recent Form</Text>
                </View>
                <View style={styles.formStrip}>
                  {derived.recentMatches.slice(0, 5).map(m => (
                    <View
                      key={m.matchId}
                      style={[
                        styles.formPill,
                        m.result === 'W' && styles.formPillW,
                        m.result === 'L' && styles.formPillL,
                      ]}
                    >
                      <Text
                        style={[
                          styles.formPillText,
                          m.result === 'W' && styles.formPillTextW,
                          m.result === 'L' && styles.formPillTextL,
                        ]}
                      >
                        {m.result}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              {derived.recentMatches.map((m, idx) => (
                <RecentMatchCard
                  key={m.matchId}
                  match={m}
                  isLast={idx === derived.recentMatches.length - 1}
                  onPress={handleOpenMatch}
                />
              ))}
            </View>
          ) : profile.stats.matches === 0 ? (
            <View style={styles.card}>
              <View style={styles.emptyMatches}>
                <View style={styles.emptyIconBox}>
                  <Award
                    size={scale(20)}
                    color={Colors.indigo}
                    strokeWidth={2.2}
                  />
                </View>
                <Text style={styles.emptyTitle}>No completed matches yet</Text>
                <Text style={styles.emptySub}>
                  Detailed batting, bowling, fielding, and form history will
                  appear here after the first finished match.
                </Text>
              </View>
            </View>
          ) : null}
        </ScrollView>
      ) : null}
    </View>
  );
};

export default PlayerProfileScreen;
