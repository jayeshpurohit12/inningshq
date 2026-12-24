import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BackHandler,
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
import { ArrowLeft, Calendar, MapPin, Zap } from 'lucide-react-native';
import ErrorState from '../../../components/common/error-state';
import PrimaryButton from '../../../components/common/primary-button';
import ScorecardView from '../../../components/common/scorecard-view';
import TeamCrest from '../../../components/common/team-crest';
import BroadcastOverlay from '../../../components/viewer/broadcast-overlay';
import RecentBallsStrip from '../../../components/viewer/recent-balls-strip';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import type { RecentDelivery } from '../../../types/api';
import {
  calcEconomy,
  calcStrikeRate,
  formatBallLabel,
  formatMatchDate,
  formatMatchTime,
  formatOvers,
  formatStageLabel,
} from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';

import { useWatchLiveScreen } from './hooks';
import styles from './styles';
import WatchLiveSkeleton from './skeleton/WatchLiveSkeleton';
import type { CommentaryRowProps, Props, WatchRoute } from './interfaces';
import routes from '../../../routes';

const ROUTES: WatchRoute[] = [
  { key: 'live', title: 'Live' },
  { key: 'scorecard', title: 'Scorecard' },
  { key: 'commentary', title: 'Commentary' },
];

function describeDelivery(
  d: RecentDelivery,
  playerMap: Map<number, string>,
): string {
  const outName = d.out ? playerMap.get(d.out) ?? `Batter #${d.out}` : '';
  const fielderName = d.fielder
    ? playerMap.get(d.fielder) ?? `Fielder #${d.fielder}`
    : '';
  if (d.wicket) {
    if (d.wicket === 'caught') {
      return fielderName
        ? `WICKET! ${outName} caught by ${fielderName}.`
        : `WICKET! ${outName} caught out.`;
    }
    if (d.wicket === 'runOut') {
      return fielderName
        ? `WICKET! ${outName} run out by ${fielderName}.`
        : `WICKET! ${outName} run out.`;
    }
    if (d.wicket === 'stumped') {
      return fielderName
        ? `WICKET! ${outName} stumped by ${fielderName}.`
        : `WICKET! ${outName} stumped.`;
    }
    return `WICKET! ${outName} (${d.wicket}).`;
  }
  const batRuns = d.batRuns ?? (!d.extra ? d.total : 0);
  if (batRuns === 6) return 'SIX! Clean hit over the ropes.';
  if (batRuns === 4) return 'FOUR! Driven nicely to the boundary.';
  if (d.extra === 'wide') {
    return d.total > 1 ? `Wide + ${d.total - 1} extra runs.` : 'Wide ball.';
  }
  if (d.extra === 'noBall') {
    return d.total > 1
      ? `No ball + ${d.total - 1} run${
          d.total - 1 === 1 ? '' : 's'
        } — Free Hit next!`
      : 'No ball — Free Hit next!';
  }
  if (d.extra === 'bye') return `${d.total} bye${d.total === 1 ? '' : 's'}.`;
  if (d.extra === 'legBye') {
    return `${d.total} leg bye${d.total === 1 ? '' : 's'}.`;
  }
  if (d.extra === 'penalty') return `Penalty — ${d.total} runs awarded.`;
  if (d.total === 0) return 'Dot ball, tight bowling.';
  return `${d.total} run${d.total === 1 ? '' : 's'} taken.`;
}

const CommentaryRow = memo(
  ({ delivery, playerMap, isLast }: CommentaryRowProps) => {
    const batRuns = delivery.batRuns ?? (!delivery.extra ? delivery.total : 0);
    const isWicket = Boolean(delivery.wicket);
    const isSix = !isWicket && batRuns === 6;
    const isFour = !isWicket && batRuns === 4;
    const isExtra = !isWicket && !isSix && !isFour && Boolean(delivery.extra);

    return (
      <View style={[styles.commRow, isLast && styles.commRowLast]}>
        <Text style={styles.commOver}>{formatOvers(delivery.balls)}</Text>
        <View
          style={[
            styles.commBadge,
            isFour && styles.commBadgeFour,
            isSix && styles.commBadgeSix,
            isWicket && styles.commBadgeWicket,
            isExtra && styles.commBadgeExtra,
          ]}
        >
          <Text
            style={[
              styles.commBadgeText,
              isFour && styles.commBadgeTextDark,
              (isSix || isWicket) && styles.commBadgeTextLight,
            ]}
          >
            {formatBallLabel(delivery)}
          </Text>
        </View>
        <View style={styles.commBody}>
          <Text style={styles.commDesc}>
            {describeDelivery(delivery, playerMap)}
          </Text>
          {delivery.milestone || delivery.overCompleted ? (
            <View style={styles.commTagRow}>
              {delivery.milestone ? (
                <Text style={styles.commTag}>
                  MILESTONE: {delivery.milestone}!
                </Text>
              ) : null}
              {delivery.overCompleted ? (
                <Text style={styles.commTag}>
                  END OF OVER {delivery.overCompleted}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
    );
  },
);

export const WatchLiveScreen: React.FC<Props> = ({ route, navigation }) => {
  const { matchId, cupId: routeCupId } = route.params;
  const layout = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);

  const toggleFullscreen = useCallback(() => {
    setIsVideoFullscreen(prev => !prev);
  }, []);

  useEffect(() => {
    if (!isVideoFullscreen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setIsVideoFullscreen(false);
      return true;
    });
    return () => sub.remove();
  }, [isVideoFullscreen]);
  const {
    index,
    setIndex,
    match,
    matchQuery,
    cup,
    cupId,
    conn,
    playerMap,
    teamA,
    teamB,
    allInnings,
    innings,
    reversedRecent,
    isLive,
    isFinished,
    ballsLeft,
    runsNeeded,
    crr,
    rrr,
    liveStats,
    isRefetching,
    handleRefresh,
    handleOpenPlayer,
  } = useWatchLiveScreen(matchId, routeCupId, navigation);

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(6), verticalScale(12)),
    }),
    [insets.top],
  );

  const renderCommentaryItem = useCallback(
    ({ item, index: idx }: { item: RecentDelivery; index: number }) => (
      <CommentaryRow
        delivery={item}
        playerMap={playerMap}
        isLast={idx === reversedRecent.length - 1}
      />
    ),
    [playerMap, reversedRecent.length],
  );

  const renderTabBar = useCallback(
    (props: React.ComponentProps<typeof TabBar<WatchRoute>>) => (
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
    ({ route: tabRoute }: { route: WatchRoute }) => {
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
              isLive={!isFinished}
            />
            {isFinished && cupId ? (
              <PrimaryButton
                title="View Match Awards & Result"
                variant="lime"
                onPress={() =>
                  navigation.navigate(routes.MATCH_RESULT, { matchId, cupId })
                }
                style={styles.resultCta}
              />
            ) : null}
          </ScrollView>
        );
      }

      if (tabRoute.key === 'commentary') {
        return (
          <FlatList
            data={reversedRecent}
            keyExtractor={(item, idx) => `${item.balls}-${idx}`}
            renderItem={renderCommentaryItem}
            contentContainerStyle={styles.tabContent}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching && index === 2}
                onRefresh={handleRefresh}
                tintColor={Colors.indigo}
              />
            }
            ListHeaderComponent={
              reversedRecent.length > 0 ? (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Ball-by-Ball</Text>
                    <Text style={styles.cardMeta}>
                      Latest {reversedRecent.length} deliveries
                    </Text>
                  </View>
                </View>
              ) : undefined
            }
            ListEmptyComponent={
              <View style={styles.card}>
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyText}>
                    Ball-by-ball commentary will appear once play starts.
                  </Text>
                </View>
              </View>
            }
          />
        );
      }

      // Live tab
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
          {innings?.freeHit ? (
            <View style={styles.freeHitBanner}>
              <Zap size={scale(15)} color={Colors.indigo} strokeWidth={2.5} />
              <Text style={styles.freeHitText}>
                Free Hit active — only Run Out allowed on this delivery.
              </Text>
            </View>
          ) : null}

          {innings?.started ? (
            <>
              {/* At the Crease */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Batting</Text>
                  <Text style={styles.cardMeta}>Tap player for stats</Text>
                </View>
                <View style={styles.tblHeader}>
                  <Text style={styles.thName}>Batter</Text>
                  <Text style={styles.thNum}>R</Text>
                  <Text style={styles.thNum}>B</Text>
                  <Text style={styles.thNum}>4s</Text>
                  <Text style={styles.thNum}>6s</Text>
                  <Text style={styles.thWide}>SR</Text>
                </View>
                {[innings.striker, innings.partner]
                  .filter((id): id is number => Boolean(id))
                  .map((id, idx, arr) => {
                    const line = innings.bat[String(id)];
                    if (!line) return null;
                    const isStriker = id === innings.striker;
                    return (
                      <Pressable
                        key={id}
                        onPress={() => handleOpenPlayer(id)}
                        style={({ pressed }) => [
                          styles.tblRow,
                          isStriker && styles.tblRowStriker,
                          idx === arr.length - 1 && styles.tblRowLast,
                          pressed && styles.rowPressed,
                        ]}
                      >
                        <View style={styles.nameCell}>
                          {isStriker ? (
                            <View style={styles.strikerDot} />
                          ) : null}
                          <Text style={styles.tdName} numberOfLines={1}>
                            {playerMap.get(id) ?? `Player #${id}`}
                            {isStriker ? ' *' : ''}
                          </Text>
                        </View>
                        <Text style={[styles.tdNum, styles.tdBold]}>
                          {line.runs}
                        </Text>
                        <Text style={styles.tdNum}>{line.balls}</Text>
                        <Text style={styles.tdNum}>{line.fours}</Text>
                        <Text style={styles.tdNum}>{line.sixes}</Text>
                        <Text style={styles.tdWide}>
                          {calcStrikeRate(line.runs, line.balls)}
                        </Text>
                      </Pressable>
                    );
                  })}
              </View>

              {/* Current Bowler */}
              {innings.bowler && innings.bowl[String(innings.bowler)] ? (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Bowling</Text>
                    <Text style={styles.cardMeta}>Current spell</Text>
                  </View>
                  <View style={styles.tblHeader}>
                    <Text style={styles.thName}>Bowler</Text>
                    <Text style={styles.thWide}>O</Text>
                    <Text style={styles.thNum}>R</Text>
                    <Text style={styles.thNum}>W</Text>
                    <Text style={styles.thWide}>Econ</Text>
                  </View>
                  <Pressable
                    onPress={() => handleOpenPlayer(innings.bowler!)}
                    style={({ pressed }) => [
                      styles.tblRow,
                      styles.tblRowLast,
                      pressed && styles.rowPressed,
                    ]}
                  >
                    <View style={styles.nameCell}>
                      <View style={styles.bowlerDot} />
                      <Text style={styles.tdName} numberOfLines={1}>
                        {playerMap.get(innings.bowler) ??
                          `Bowler #${innings.bowler}`}
                      </Text>
                    </View>
                    <Text style={[styles.tdWide, styles.tdBold]}>
                      {formatOvers(innings.bowl[String(innings.bowler)].balls)}
                    </Text>
                    <Text style={styles.tdNum}>
                      {innings.bowl[String(innings.bowler)].runs}
                    </Text>
                    <Text
                      style={[
                        styles.tdNum,
                        innings.bowl[String(innings.bowler)].wickets > 0 &&
                          styles.tdWicket,
                      ]}
                    >
                      {innings.bowl[String(innings.bowler)].wickets}
                    </Text>
                    <Text style={styles.tdWide}>
                      {calcEconomy(
                        innings.bowl[String(innings.bowler)].runs,
                        innings.bowl[String(innings.bowler)].balls,
                      )}
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              <RecentBallsStrip balls={innings.recent} />
            </>
          ) : match ? (
            <View style={styles.preMatchCard}>
              <View style={styles.preVsRow}>
                <View style={styles.preTeamCol}>
                  <TeamCrest
                    name={teamA?.name ?? 'A'}
                    size={50}
                    seed={match.a}
                    imageUri={teamA?.icon}
                  />
                  <Text style={styles.preTeamName} numberOfLines={2}>
                    {teamA?.name ?? `Team #${match.a}`}
                  </Text>
                </View>
                <View style={styles.preVsPill}>
                  <Text style={styles.preVsText}>VS</Text>
                </View>
                <View style={styles.preTeamCol}>
                  <TeamCrest
                    name={teamB?.name ?? 'B'}
                    size={50}
                    seed={match.b}
                    imageUri={teamB?.icon}
                  />
                  <Text style={styles.preTeamName} numberOfLines={2}>
                    {teamB?.name ?? `Team #${match.b}`}
                  </Text>
                </View>
              </View>
              <View style={styles.preMetaWrap}>
                {match.time ? (
                  <View style={styles.preMetaRow}>
                    <Calendar
                      size={scale(14)}
                      color={Colors.indigo}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.preMetaText}>
                      {formatMatchDate(match.time)} ·{' '}
                      {formatMatchTime(match.time)}
                    </Text>
                  </View>
                ) : null}
                {match.venue ? (
                  <View style={styles.preMetaRow}>
                    <MapPin
                      size={scale(14)}
                      color={Colors.indigo}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.preMetaText}>{match.venue}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}

          {isFinished && cupId ? (
            <PrimaryButton
              title="View Match Awards & Result"
              variant="lime"
              onPress={() =>
                navigation.navigate(routes.MATCH_RESULT, { matchId, cupId })
              }
              style={styles.resultCta}
            />
          ) : null}
        </ScrollView>
      );
    },
    [
      allInnings,
      cup?.teams,
      cup?.players,
      cup?.overs,
      cupId,
      match,
      matchId,
      innings,
      teamA,
      teamB,
      playerMap,
      reversedRecent,
      isFinished,
      isRefetching,
      index,
      handleRefresh,
      handleOpenPlayer,
      renderCommentaryItem,
      navigation,
    ],
  );

  const stageLabel = formatStageLabel(match?.stage).toUpperCase();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" hidden={isVideoFullscreen} />

      {/* Broadcast Header */}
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
          <ArrowLeft
            size={scale(18)}
            color={Colors.textInverse}
            strokeWidth={2.3}
          />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {match
              ? `${teamA?.name ?? 'Team A'} vs ${teamB?.name ?? 'Team B'}`
              : 'Live Match'}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {[cup?.name, stageLabel].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <View style={[styles.headerStatus, isLive && styles.headerStatusLive]}>
          {isLive ? <View style={styles.headerStatusDot} /> : null}
          <Text
            style={[
              styles.headerStatusText,
              isLive && styles.headerStatusTextLive,
            ]}
          >
            {isLive ? 'LIVE' : isFinished ? 'FINAL' : 'SOON'}
          </Text>
        </View>
      </View>

      {!match && matchQuery.isLoading ? (
        <WatchLiveSkeleton />
      ) : !match && matchQuery.isError ? (
        <ErrorState
          title="Could not load match"
          message={getErrorMessage(matchQuery.error)}
          onRetry={handleRefresh}
        />
      ) : (
        <>
          <View
            style={
              isVideoFullscreen ? styles.fullscreenVideoWrap : undefined
            }
          >
            <BroadcastOverlay
              overlay={match?.overlay}
              videoUrl={match?.video ?? null}
              connectionStatus={conn}
              liveStats={liveStats}
              isFullscreen={isVideoFullscreen}
              onToggleFullscreen={toggleFullscreen}
            />
          </View>

          {/* Compact Run-Rate / Target Strip */}
          {innings?.started ? (
            <View style={styles.metricsStrip}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>CRR</Text>
                <Text style={styles.metricValue}>{crr}</Text>
              </View>
              <View style={styles.metricDivider} />
              {innings.target > 0 ? (
                <>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Need</Text>
                    <Text style={[styles.metricValue, styles.metricValueLime]}>
                      {runsNeeded} ({ballsLeft}b)
                    </Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>RRR</Text>
                    <Text style={styles.metricValue}>{rrr ?? '—'}</Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Extras</Text>
                    <Text style={styles.metricValue}>{innings.extras}</Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Balls Left</Text>
                    <Text style={styles.metricValue}>{ballsLeft}</Text>
                  </View>
                </>
              )}
            </View>
          ) : null}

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

export default WatchLiveScreen;
