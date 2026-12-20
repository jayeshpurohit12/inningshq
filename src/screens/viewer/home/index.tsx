import React, { memo, useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BarChart3,
  Calendar,
  ChevronRight,
  MapPin,
  Play,
  Trophy,
  Tv,
  Users,
} from 'lucide-react-native';
import EmptyState from '../../../components/common/empty-state';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import type { MatchListItem, PlayoffFormat } from '../../../types/api';
import {
  formatMatchTime,
  formatOvers,
  formatRoleLabel,
} from '../../../utils/cricket';

import styles from './styles';
import HomeSkeleton from './skeleton/HomeSkeleton';
import { useViewerHomeScreen } from './hooks';
import type {
  LiveMatchCardProps,
  QuickTileProps,
  UpcomingCardProps,
} from './interfaces';
import routes from '../../../routes';

const FORMAT_LABELS: Record<PlayoffFormat, string> = {
  top4: 'Top 4',
  top3: 'Top 3',
  standard: 'Standard Semis',
  custom: 'Custom',
};

function getScoreForTeam(match: MatchListItem, teamId: number): string | null {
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

function formatShortDate(iso: string | null): string {
  if (!iso) return 'TBD';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'TBD';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

const LiveMatchCard = memo(({ match, onPress }: LiveMatchCardProps) => {
  const nameA = match.teamAName ?? `Team #${match.a}`;
  const nameB = match.teamBName ?? `Team #${match.b}`;
  const scoreA = getScoreForTeam(match, match.a);
  const scoreB = getScoreForTeam(match, match.b);
  const stageText =
    match.stage === 'final'
      ? 'Final'
      : match.stage === 'semi'
      ? 'Semi-final'
      : 'League';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Watch live ${nameA} vs ${nameB}`}
      onPress={() => onPress(match)}
      style={({ pressed }) => [styles.liveCard, pressed && styles.cardPressed]}
    >
      <View style={styles.liveBody}>
        <View style={styles.liveTopRow}>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveBadgeText}>LIVE</Text>
          </View>
          <Text style={styles.liveCupText} numberOfLines={1}>
            {[match.cupName, stageText].filter(Boolean).join(' · ')}
          </Text>
        </View>

        <View style={styles.matchTeamRow}>
          <View style={styles.matchTeamLeft}>
            <TeamCrest name={nameA} size={28} seed={match.a} />
            <Text style={styles.matchTeamName} numberOfLines={1}>
              {nameA}
            </Text>
          </View>
          {scoreA ? <Text style={styles.matchScore}>{scoreA}</Text> : null}
        </View>

        <View style={styles.matchTeamRow}>
          <View style={styles.matchTeamLeft}>
            <TeamCrest name={nameB} size={28} seed={match.b} />
            <Text style={styles.matchTeamName} numberOfLines={1}>
              {nameB}
            </Text>
          </View>
          {scoreB ? <Text style={styles.matchScore}>{scoreB}</Text> : null}
        </View>
      </View>

      <View style={styles.liveFooter}>
        <View style={styles.liveVenueRow}>
          <MapPin size={scale(12)} color={Colors.textMuted} strokeWidth={2.2} />
          <Text style={styles.liveVenueText} numberOfLines={1}>
            {match.venue || 'Match live now'}
          </Text>
        </View>
        <View style={styles.watchBtn}>
          <Play size={scale(11)} color={Colors.indigo} fill={Colors.indigo} />
          <Text style={styles.watchBtnText}>Watch live</Text>
        </View>
      </View>
    </Pressable>
  );
});

const UpcomingCard = memo(({ match, isLast, onPress }: UpcomingCardProps) => {
  const nameA = match.teamAName ?? `Team #${match.a}`;
  const nameB = match.teamBName ?? `Team #${match.b}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open fixture ${nameA} vs ${nameB}`}
      onPress={() => onPress(match)}
      style={({ pressed }) => [
        styles.upRow,
        isLast && styles.upRowLast,
        pressed && styles.upRowPressed,
      ]}
    >
      <TeamCrest name={nameA} size={32} seed={match.a} />
      <View style={styles.upMain}>
        <Text style={styles.upMatchup} numberOfLines={1}>
          {nameA} vs {nameB}
        </Text>
        <Text style={styles.upMeta} numberOfLines={1}>
          {[match.cupName, match.venue].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <View style={styles.upTimeBadge}>
        <Text style={styles.upDateText}>{formatShortDate(match.time)}</Text>
        <Text style={styles.upTimeText}>
          {match.time ? formatMatchTime(match.time) : 'TBD'}
        </Text>
      </View>
    </Pressable>
  );
});

const QuickTile = memo(({ label, subtitle, Icon, onPress }: QuickTileProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={({ pressed }) => [styles.quickTile, pressed && styles.cardPressed]}
  >
    <View style={styles.quickIconBox}>
      <Icon size={scale(17)} color={Colors.indigo} strokeWidth={2.2} />
    </View>
    <View style={styles.quickTextWrap}>
      <Text style={styles.quickTitle} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.quickSub} numberOfLines={1}>
        {subtitle}
      </Text>
    </View>
    <ChevronRight size={scale(16)} color={Colors.textMuted} strokeWidth={2.2} />
  </Pressable>
));

export const HomeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
    navigation,
    canSwitchMode,
    myTeam,
    featuredCup,
    otherCups,
    liveMatches,
    upcomingMatches,
    greetingName,
    featuredIsLive,
    isLoadingInitial,
    isRefetching,
    onRefresh,
    handleWatchMatch,
    handleSwitchCreator,
  } = useViewerHomeScreen();

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(14)),
    }),
    [insets.top],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Minimalist White Top Bar */}
      <View style={[styles.topBar, headerPadding]}>
        <View style={styles.brandLockup}>
          <View style={styles.logoMark}>
            <View style={styles.logoSlash} />
            <View style={styles.logoSlash} />
            <View style={styles.logoSlash} />
          </View>
          <Text style={styles.brandName}>INNINGS HQ</Text>
        </View>

        {canSwitchMode ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Switch to Creator mode"
            onPress={handleSwitchCreator}
            style={({ pressed }) => [
              styles.switchBtn,
              pressed && styles.switchBtnPressed,
            ]}
          >
            <Trophy size={scale(12)} color={Colors.lime} strokeWidth={2.5} />
            <Text style={styles.switchText}>Creator</Text>
          </Pressable>
        ) : liveMatches.length > 0 ? (
          <View style={styles.liveChip}>
            <View style={styles.liveDot} />
            <Text style={styles.liveChipText}>{liveMatches.length} Live</Text>
          </View>
        ) : null}
      </View>

      {isLoadingInitial ? (
        <HomeSkeleton />
      ) : (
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
          {/* Greeting */}
          <View style={styles.greetWrap}>
            <Text style={styles.greet}>Hi, {greetingName}</Text>
            <Text style={styles.greetSub}>
              {featuredCup
                ? `Matchday at ${featuredCup.name}`
                : 'Follow live scores, squads, and standings'}
            </Text>
          </View>

          {/* Featured Tournament Hero */}
          {featuredCup ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open ${featuredCup.name} standings`}
              onPress={() =>
                navigation.navigate(routes.STANDINGS, { cupId: featuredCup.id })
              }
              style={({ pressed }) => [
                styles.heroCard,
                pressed && styles.heroCardPressed,
              ]}
            >
              <View style={styles.heroTopRow}>
                <View
                  style={[
                    styles.heroStatusBadge,
                    featuredIsLive && styles.heroStatusLive,
                  ]}
                >
                  {featuredIsLive ? (
                    <View style={styles.heroStatusDot} />
                  ) : null}
                  <Text
                    style={[
                      styles.heroStatusText,
                      featuredIsLive && styles.heroStatusTextLive,
                    ]}
                  >
                    {featuredIsLive
                      ? 'Live now'
                      : FORMAT_LABELS[featuredCup.format]}
                  </Text>
                </View>
                <View style={styles.heroActionChip}>
                  <Text style={styles.heroActionText}>Standings</Text>
                  <ChevronRight
                    size={scale(14)}
                    color={Colors.lime}
                    strokeWidth={2.5}
                  />
                </View>
              </View>

              <View style={styles.heroMain}>
                <TeamCrest
                  name={featuredCup.name}
                  size={52}
                  seed={featuredCup.id}
                  imageUri={featuredCup.logo}
                />
                <View style={styles.heroInfo}>
                  <Text style={styles.heroTitle} numberOfLines={2}>
                    {featuredCup.name}
                  </Text>
                  <View style={styles.heroMetaRow}>
                    <MapPin
                      size={scale(12)}
                      color={Colors.lime}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.heroVenue} numberOfLines={1}>
                      {featuredCup.venue}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.heroChips}>
                <View style={styles.ruleChip}>
                  <Text style={styles.ruleChipText}>
                    {featuredCup.overs} overs
                  </Text>
                </View>
                <View style={styles.ruleChip}>
                  <Text style={styles.ruleChipText}>
                    {featuredCup.ballType === 'leather' ? 'Leather' : 'Tennis'}{' '}
                    ball
                  </Text>
                </View>
                <View style={styles.ruleChip}>
                  <Text style={styles.ruleChipText}>
                    {featuredCup.pointsPerWin} pts / win
                  </Text>
                </View>
              </View>
            </Pressable>
          ) : (
            <EmptyState
              icon={
                <Trophy
                  size={scale(34)}
                  color={Colors.indigo}
                  strokeWidth={1.8}
                />
              }
              title="No live tournaments yet"
              subtitle="Published tournaments and matches will appear here as soon as they go live."
            />
          )}

          {/* Your Team Spotlight */}
          {myTeam ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open your team ${myTeam.teamName}`}
              onPress={() =>
                navigation.navigate(routes.TEAMS, { cupId: myTeam.cup })
              }
              style={({ pressed }) => [
                styles.teamCard,
                pressed && styles.teamCardPressed,
              ]}
            >
              <TeamCrest name={myTeam.teamName} size={46} seed={myTeam.team} />
              <View style={styles.teamInfo}>
                <View style={styles.teamTopLine}>
                  <Text style={styles.teamEyebrow}>Your Team</Text>
                  <View style={styles.roleBadge}>
                    <Text style={styles.roleBadgeText}>
                      {formatRoleLabel(myTeam.role)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.teamName} numberOfLines={1}>
                  {myTeam.teamName}
                </Text>
                <Text style={styles.teamCup} numberOfLines={1}>
                  {myTeam.cupName}
                </Text>
              </View>
              <ChevronRight
                size={scale(20)}
                color={Colors.indigo}
                strokeWidth={2.3}
              />
            </Pressable>
          ) : null}

          {/* Live Now Section */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>Live Now</Text>
                {liveMatches.length > 0 ? (
                  <View style={styles.countPill}>
                    <Text style={styles.countPillText}>
                      {liveMatches.length} live
                    </Text>
                  </View>
                ) : null}
              </View>
              {liveMatches.length > 0 && featuredCup ? (
                <Pressable
                  hitSlop={8}
                  onPress={() =>
                    navigation.navigate(routes.STANDINGS, {
                      cupId: featuredCup.id,
                    })
                  }
                  style={styles.seeAllBtn}
                >
                  <Text style={styles.seeAllText}>Fixtures</Text>
                  <ChevronRight
                    size={scale(14)}
                    color={Colors.indigo}
                    strokeWidth={2.4}
                  />
                </Pressable>
              ) : null}
            </View>

            {liveMatches.length > 0 ? (
              liveMatches.map(match => (
                <LiveMatchCard
                  key={match.id}
                  match={match}
                  onPress={handleWatchMatch}
                />
              ))
            ) : (
              <View style={styles.emptyLiveCard}>
                <View style={styles.emptyLiveIcon}>
                  <Tv
                    size={scale(19)}
                    color={Colors.indigo}
                    strokeWidth={2.2}
                  />
                </View>
                <View style={styles.emptyLiveBody}>
                  <Text style={styles.emptyLiveTitle}>
                    No live matches right now
                  </Text>
                  <Text style={styles.emptyLiveSub}>
                    Scores update here live the moment play starts.
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Upcoming Fixtures */}
          {upcomingMatches.length > 0 ? (
            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <Calendar
                    size={scale(15)}
                    color={Colors.indigo}
                    strokeWidth={2.3}
                  />
                  <Text style={styles.sectionTitle}>Upcoming Matches</Text>
                </View>
              </View>
              <View style={styles.listCard}>
                {upcomingMatches.map((match, idx) => (
                  <UpcomingCard
                    key={match.id}
                    match={match}
                    isLast={idx === upcomingMatches.length - 1}
                    onPress={handleWatchMatch}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {/* Quick Explore */}
          {featuredCup ? (
            <View style={styles.quickGrid}>
              <QuickTile
                label="Teams"
                subtitle="Squads & captains"
                Icon={Users}
                onPress={() =>
                  navigation.navigate(routes.TEAMS, { cupId: featuredCup.id })
                }
              />
              <QuickTile
                label="Standings"
                subtitle="Points & NRR"
                Icon={BarChart3}
                onPress={() =>
                  navigation.navigate(routes.STANDINGS, {
                    cupId: featuredCup.id,
                  })
                }
              />
            </View>
          ) : null}

          {/* Other Published Tournaments */}
          {otherCups.length > 0 ? (
            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>More Tournaments</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.cupsStrip}
              >
                {otherCups.map(cup => (
                  <Pressable
                    key={cup.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${cup.name}`}
                    onPress={() =>
                      navigation.navigate(routes.STANDINGS, { cupId: cup.id })
                    }
                    style={({ pressed }) => [
                      styles.cupChip,
                      pressed && styles.cardPressed,
                    ]}
                  >
                    <TeamCrest
                      name={cup.name}
                      size={28}
                      seed={cup.id}
                      imageUri={cup.logo}
                    />
                    <Text style={styles.cupChipText} numberOfLines={1}>
                      {cup.name}
                    </Text>
                    <ChevronRight
                      size={scale(14)}
                      color={Colors.textMuted}
                      strokeWidth={2.2}
                    />
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
};

export default HomeScreen;
