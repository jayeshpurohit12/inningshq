import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  CircleDot,
  ClipboardList,
  LayoutGrid,
  Radio,
  UserMinus,
  X,
  Zap,
} from 'lucide-react-native';
import routes from '../../../routes';
import ErrorState from '../../../components/common/error-state';
import PrimaryButton from '../../../components/common/primary-button';
import ScorecardView from '../../../components/common/scorecard-view';
import SelectModal from '../../../components/common/select-modal';
import StatusPill from '../../../components/common/status-pill';
import TeamCrest from '../../../components/common/team-crest';
import RetireSheet from '../../../components/creator/retire-sheet';
import RetiredReturnModal from '../../../components/creator/retired-return-modal';
import OverlayShareButton from '../../../components/creator/overlay-share-button';
import ScoringPad from '../../../components/creator/scoring-pad';
import WicketSheet from '../../../components/creator/wicket-sheet';
import RecentBallsStrip from '../../../components/viewer/recent-balls-strip';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import {
  calcEconomy,
  calcStrikeRate,
  formatOvers,
} from '../../../utils/cricket';

import styles from './styles';
import LiveScoringSkeleton from './skeleton/LiveScoringSkeleton';
import { getExtraPresets, useLiveScoringScreen } from './hooks';
import type { Props } from './interfaces';

export const LiveScoringScreen: React.FC<Props> = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const {
    cup,
    match,
    inningsList,
    innings,
    players,
    teams,
    batTeam,
    bowlTeam,
    striker,
    partner,
    bowler,
    strikerLine,
    partnerLine,
    bowlerLine,
    availableBatters,
    unusedBatters,
    retiredHurtBatters,
    retiredBatterIds,
    awaitingRetiredReturn,
    retiredReturnVisible,
    setRetiredPromptDismissed,
    canRetire,
    fieldingTeam,
    eligibleBowlers,
    batterOptions,
    bowlerOptions,
    totalOvers,
    totalBalls,
    maxWickets,
    currentBalls,
    currentRuns,
    currentWickets,
    target,
    ballsLeft,
    runsNeeded,
    crr,
    rrr,
    stageLabel,
    needsBatterChange,
    needsBowlerChange,
    pendingCount,
    activeView,
    setActiveView,
    wicketOpen,
    setWicketOpen,
    retireOpen,
    setRetireOpen,
    extraModal,
    setExtraModal,
    extraRunsText,
    setExtraRunsText,
    extraOffBat,
    setExtraOffBat,
    parsedExtraRuns,
    extraNeedsMinOne,
    extraTotalPreview,
    replacePicker,
    setReplacePicker,
    isLoading,
    hasError,
    errorMessage,
    sendEvent,
    handleRun,
    handleExtraPress,
    confirmExtraModal,
    handleWicketConfirm,
    handleRetireConfirm,
    handleRetiredReturn,
    handleEndInnings,
    handleRetry,
  } = useLiveScoringScreen({ route, navigation });

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(6), verticalScale(12)),
    }),
    [insets.top],
  );
  const modalPadding = useMemo(
    () => ({
      paddingBottom: Math.max(
        insets.bottom + verticalScale(12),
        verticalScale(20),
      ),
    }),
    [insets.bottom],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Broadcast Scoreboard Header */}
      <View style={[styles.scoreHeader, headerPadding]}>
        <View style={styles.headerTop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={10}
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

          <View style={styles.headerCenter}>
            <View style={styles.liveRow}>
              <View style={styles.liveDot} />
              <Text style={styles.brand}>
                {innings?.superOver ? 'SUPER OVER' : 'LIVE SCORING'}
              </Text>
            </View>
            <Text style={styles.headerSub} numberOfLines={1}>
              {[cup?.name, stageLabel].filter(Boolean).join(' · ')}
            </Text>
          </View>

          <View style={styles.headerRight}>
            {innings?.freeHit ? (
              <StatusPill label="FREE HIT" tone="lime" />
            ) : pendingCount > 0 ? (
              <View style={styles.syncPill}>
                <ActivityIndicator size="small" color={Colors.lime} />
                <Text style={styles.syncText}>Saving</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.scoreRow}>
          <TeamCrest
            name={batTeam?.name ?? 'BAT'}
            size={scale(46)}
            seed={batTeam?.id ?? 1}
            imageUri={batTeam?.icon}
          />
          <View style={styles.scoreCenter}>
            <Text style={styles.teamTitle} numberOfLines={1}>
              {batTeam?.name ?? 'Batting Team'}
            </Text>
            <View style={styles.scoreLine}>
              <Text style={styles.bigScore}>
                {currentRuns}/{currentWickets}
              </Text>
              <Text style={styles.oversInline}>
                {formatOvers(currentBalls)}/{totalOvers} ov
              </Text>
            </View>
            <Text style={styles.vsLine} numberOfLines={1}>
              vs {bowlTeam?.name ?? 'Bowling'}
              {target > 0 ? ` · Target ${target}` : ''}
            </Text>
          </View>
          <View style={styles.broadcastActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Go live for Match #${route.params.matchId}`}
              hitSlop={6}
              onPress={() =>
                navigation.navigate(routes.GO_LIVE, {
                  matchId: route.params.matchId,
                  cupId: route.params.cupId,
                })
              }
              style={({ pressed }) => [
                styles.goLiveChip,
                pressed && styles.backBtnPressed,
              ]}
            >
              <Radio
                size={scale(11)}
                color={Colors.textInverse}
                strokeWidth={2.5}
              />
              <Text style={styles.goLiveChipText}>Go Live</Text>
            </Pressable>
            <OverlayShareButton
              matchId={route.params.matchId}
              label={
                batTeam && bowlTeam
                  ? `${batTeam.name} vs ${bowlTeam.name}`
                  : cup?.name
              }
              compact
            />
          </View>
        </View>

        {/* Compact Run-Rate / Equation Strip */}
        <View style={styles.metricsStrip}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>CRR</Text>
            <Text style={styles.metricValue}>{crr}</Text>
          </View>
          <View style={styles.metricDivider} />
          {target > 0 ? (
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
                <Text style={styles.metricValue}>{innings?.extras ?? 0}</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Balls Left</Text>
                <Text style={styles.metricValue}>{ballsLeft}</Text>
              </View>
            </>
          )}
        </View>
      </View>

      {isLoading ? (
        <LiveScoringSkeleton />
      ) : hasError ? (
        <ErrorState
          title="Could not load match"
          message={errorMessage}
          onRetry={handleRetry}
        />
      ) : (
        <>
          {/* Compact 1-tap toggle: Scoring Pad vs Full Scorecard (0 DB calls) */}
          <View style={styles.modeBar}>
            {(
              [
                { key: 'pad', label: 'Scoring Pad', Icon: LayoutGrid },
                { key: 'scorecard', label: 'Scorecard', Icon: ClipboardList },
              ] as const
            ).map(({ key, label, Icon }) => {
              const active = activeView === key;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => setActiveView(key)}
                  style={[styles.modeTab, active && styles.modeTabActive]}
                >
                  <Icon
                    size={scale(14)}
                    color={active ? Colors.lime : Colors.textSecondary}
                    strokeWidth={2.3}
                  />
                  <Text
                    style={[
                      styles.modeTabText,
                      active && styles.modeTabTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {activeView === 'scorecard' ? (
              <ScorecardView
                innings={inningsList ?? []}
                teams={teams}
                players={players}
                matchOvers={match?.overs ?? cup?.overs ?? 0}
                isLive={match?.status !== 'finished'}
              />
            ) : (
              <>
                {innings?.freeHit ? (
                  <View style={styles.freeHitBanner}>
                    <Zap
                      size={scale(15)}
                      color={Colors.indigo}
                      strokeWidth={2.5}
                    />
                    <Text style={styles.freeHitText}>
                      Free Hit active — batter can only be dismissed via Run
                      Out.
                    </Text>
                  </View>
                ) : null}

                {/* Active Players Card */}
                <View style={styles.playersCard}>
                  <Pressable
                    disabled={!needsBatterChange}
                    onPress={() => setReplacePicker('batter')}
                    style={[
                      styles.playerRow,
                      striker && styles.playerRowStriker,
                      !striker && styles.playerRowMissing,
                    ]}
                  >
                    <View style={[styles.dot, striker && styles.dotStriker]} />
                    <View style={styles.playerMain}>
                      <Text
                        style={[
                          styles.playerName,
                          !striker && styles.playerNameMissing,
                        ]}
                        numberOfLines={1}
                      >
                        {striker
                          ? `${striker.name} *`
                          : 'Select incoming batter'}
                      </Text>
                      <Text style={styles.playerMeta}>
                        {striker && strikerLine
                          ? `Striker · ${strikerLine.fours}×4  ${strikerLine.sixes}×6`
                          : 'Striker'}
                      </Text>
                    </View>
                    {strikerLine ? (
                      <View style={styles.playerStatCol}>
                        <Text style={styles.playerStat}>
                          {strikerLine.runs} ({strikerLine.balls})
                        </Text>
                        <Text style={styles.playerSubStat}>
                          SR{' '}
                          {calcStrikeRate(strikerLine.runs, strikerLine.balls)}
                        </Text>
                      </View>
                    ) : (
                      <ChevronRight
                        size={scale(16)}
                        color={Colors.warning}
                        strokeWidth={2.3}
                      />
                    )}
                  </Pressable>

                  <Pressable
                    disabled={!needsBatterChange}
                    onPress={() => setReplacePicker('batter')}
                    style={[
                      styles.playerRow,
                      !partner && styles.playerRowMissing,
                    ]}
                  >
                    <View style={styles.dot} />
                    <View style={styles.playerMain}>
                      <Text
                        style={[
                          styles.playerName,
                          !partner && styles.playerNameMissing,
                        ]}
                        numberOfLines={1}
                      >
                        {partner ? partner.name : 'Select incoming batter'}
                      </Text>
                      <Text style={styles.playerMeta}>
                        {partner && partnerLine
                          ? `Non-striker · ${partnerLine.fours}×4  ${partnerLine.sixes}×6`
                          : 'Non-striker'}
                      </Text>
                    </View>
                    {partnerLine ? (
                      <View style={styles.playerStatCol}>
                        <Text style={styles.playerStat}>
                          {partnerLine.runs} ({partnerLine.balls})
                        </Text>
                        <Text style={styles.playerSubStat}>
                          SR{' '}
                          {calcStrikeRate(partnerLine.runs, partnerLine.balls)}
                        </Text>
                      </View>
                    ) : (
                      <ChevronRight
                        size={scale(16)}
                        color={Colors.warning}
                        strokeWidth={2.3}
                      />
                    )}
                  </Pressable>

                  <Pressable
                    disabled={!needsBowlerChange}
                    onPress={() => setReplacePicker('bowler')}
                    style={[
                      styles.playerRow,
                      styles.bowlerRow,
                      !bowler && styles.playerRowMissing,
                    ]}
                  >
                    <CircleDot
                      size={scale(15)}
                      color={bowler ? Colors.indigo : Colors.warning}
                      strokeWidth={2.3}
                    />
                    <View style={styles.playerMain}>
                      <Text
                        style={[
                          styles.playerName,
                          !bowler && styles.playerNameMissing,
                        ]}
                        numberOfLines={1}
                      >
                        {bowler ? bowler.name : 'Select next bowler'}
                      </Text>
                      <Text style={styles.playerMeta}>
                        {bowlerLine
                          ? `Bowling · Econ ${calcEconomy(
                              bowlerLine.runs,
                              bowlerLine.balls,
                            )}`
                          : 'Bowler'}
                      </Text>
                    </View>
                    {bowlerLine ? (
                      <View style={styles.playerStatCol}>
                        <Text style={styles.playerStat}>
                          {bowlerLine.wickets}/{bowlerLine.runs}
                        </Text>
                        <Text style={styles.playerSubStat}>
                          {formatOvers(bowlerLine.balls)} ov
                        </Text>
                      </View>
                    ) : (
                      <ChevronRight
                        size={scale(16)}
                        color={Colors.warning}
                        strokeWidth={2.3}
                      />
                    )}
                  </Pressable>

                  {canRetire ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Retire batter"
                      onPress={() => setRetireOpen(true)}
                      style={({ pressed }) => [
                        styles.retireBar,
                        pressed && styles.retireBarPressed,
                      ]}
                    >
                      <UserMinus
                        size={scale(13)}
                        color={Colors.warning}
                        strokeWidth={2.3}
                      />
                      <Text style={styles.retireBarText}>
                        Retire Batter (Hurt / Out)
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                {/* Replacement Prompt */}
                {needsBatterChange || needsBowlerChange ? (
                  <View style={styles.alertBox}>
                    <View style={styles.alertHeader}>
                      <AlertCircle
                        size={scale(15)}
                        color={Colors.warning}
                        strokeWidth={2.3}
                      />
                      <Text style={styles.alertText}>
                        {awaitingRetiredReturn
                          ? 'Decide if the retired-hurt batter will return to bat or end the innings.'
                          : needsBatterChange && needsBowlerChange
                          ? 'Select incoming batter and next bowler to resume.'
                          : needsBatterChange
                          ? 'Select incoming batter to continue.'
                          : 'Over complete — select the next bowler.'}
                      </Text>
                    </View>
                    <View style={styles.alertBtns}>
                      {awaitingRetiredReturn ? (
                        <PrimaryButton
                          title="Decide Return"
                          onPress={() => setRetiredPromptDismissed(false)}
                          style={styles.flex}
                        />
                      ) : needsBatterChange ? (
                        <PrimaryButton
                          title="Pick Batter"
                          onPress={() => setReplacePicker('batter')}
                          style={styles.flex}
                        />
                      ) : null}
                      {needsBowlerChange ? (
                        <PrimaryButton
                          title="Pick Bowler"
                          variant="indigo"
                          onPress={() => setReplacePicker('bowler')}
                          style={styles.flex}
                        />
                      ) : null}
                    </View>
                  </View>
                ) : null}

                {/* Recent Balls */}
                <View style={styles.recentWrap}>
                  <RecentBallsStrip balls={innings?.recent ?? []} />
                </View>

                {/* Scoring Pad — stays live & unblocked via optimistic setQueryData */}
                <View style={styles.padCard}>
                  <ScoringPad
                    disabled={needsBatterChange || needsBowlerChange}
                    undoDisabled={!match || match.revision === 0}
                    isFreeHit={Boolean(innings?.freeHit)}
                    onRun={handleRun}
                    onSevenPlus={() => {
                      setExtraRunsText('7');
                      setExtraModal('sevenPlus');
                    }}
                    onExtra={handleExtraPress}
                    onWicket={() => setWicketOpen(true)}
                    onUndo={() => sendEvent({ type: 'undo' })}
                  />
                </View>
              </>
            )}
          </ScrollView>
        </>
      )}

      {/* Full-Scenario Wicket Sheet */}
      <WicketSheet
        visible={wicketOpen}
        isFreeHit={Boolean(innings?.freeHit)}
        currentBalls={currentBalls}
        totalBalls={totalBalls}
        currentWickets={currentWickets}
        maxWickets={maxWickets}
        currentRuns={currentRuns}
        target={target}
        striker={striker}
        partner={partner}
        currentBowler={bowler}
        availableBatters={availableBatters}
        retiredBatterIds={retiredBatterIds}
        requireIncoming={unusedBatters.length > 0}
        fieldingTeam={fieldingTeam}
        eligibleBowlers={eligibleBowlers}
        loading={false}
        onClose={() => setWicketOpen(false)}
        onConfirm={handleWicketConfirm}
      />

      <RetireSheet
        visible={retireOpen}
        striker={striker}
        partner={partner}
        currentWickets={currentWickets}
        maxWickets={maxWickets}
        unusedBatters={unusedBatters}
        retiredHurtBatters={retiredHurtBatters}
        onClose={() => setRetireOpen(false)}
        onConfirm={handleRetireConfirm}
      />

      <RetiredReturnModal
        visible={retiredReturnVisible}
        wickets={currentWickets}
        retiredBatters={retiredHurtBatters}
        batStats={innings?.bat ?? {}}
        onReturn={handleRetiredReturn}
        onEndInnings={handleEndInnings}
        onDismiss={() => setRetiredPromptDismissed(true)}
      />

      {/* Extras / 7+ Bottom Sheet */}
      <Modal
        visible={extraModal !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setExtraModal(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setExtraModal(null)}
        >
          <Pressable
            style={[styles.modalSheet, modalPadding]}
            onPress={() => {}}
          >
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {extraModal === 'sevenPlus'
                    ? '7+ Runs'
                    : extraModal === 'wide'
                    ? 'Wide Ball'
                    : extraModal === 'noBall'
                    ? 'No Ball'
                    : extraModal === 'bye'
                    ? 'Bye Runs'
                    : 'Leg Bye Runs'}
                </Text>
                <Text style={styles.modalSub}>
                  {extraModal === 'wide'
                    ? '1 extra run added automatically + completed runs'
                    : extraModal === 'noBall'
                    ? '1 extra + free hit awarded automatically'
                    : extraModal === 'sevenPlus'
                    ? 'Enter total runs scored off this ball'
                    : 'Must be at least 1 completed run'}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close extras sheet"
                hitSlop={8}
                onPress={() => setExtraModal(null)}
                style={styles.closeBtn}
              >
                <X
                  size={scale(16)}
                  color={Colors.textPrimary}
                  strokeWidth={2.4}
                />
              </Pressable>
            </View>

            <View style={styles.chipRow}>
              {getExtraPresets(extraModal).map(val => {
                const active = parsedExtraRuns === val;
                return (
                  <Pressable
                    key={val}
                    onPress={() => setExtraRunsText(String(val))}
                    style={[styles.quickChip, active && styles.quickChipActive]}
                  >
                    <Text
                      style={[
                        styles.quickChipText,
                        active && styles.quickChipTextActive,
                      ]}
                    >
                      {val}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {extraModal === 'noBall' ? (
              <>
                <Text style={styles.toggleLabel}>Runs source</Text>
                <View style={styles.toggleRow}>
                  {[
                    { val: true, label: 'Off the bat' },
                    { val: false, label: 'Extra / Bye' },
                  ].map(opt => {
                    const active = extraOffBat === opt.val;
                    return (
                      <Pressable
                        key={String(opt.val)}
                        onPress={() => setExtraOffBat(opt.val)}
                        style={[
                          styles.toggleBtn,
                          active && styles.toggleBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.toggleText,
                            active && styles.toggleTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            <TextInput
              style={styles.modalInput}
              keyboardType="number-pad"
              value={extraRunsText}
              onChangeText={t => setExtraRunsText(t.replace(/\D/g, ''))}
              placeholder="0"
              placeholderTextColor={Colors.textMuted}
            />

            <View style={styles.previewPill}>
              <Text style={styles.previewPillText}>
                {extraNeedsMinOne
                  ? 'Enter at least 1 completed run'
                  : `Total added to score: +${extraTotalPreview} ${
                      extraTotalPreview === 1 ? 'run' : 'runs'
                    }`}
              </Text>
            </View>

            <View style={styles.alertBtns}>
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={() => setExtraModal(null)}
                style={styles.ctaFlex}
              />
              <PrimaryButton
                title="Record Ball"
                variant="lime"
                disabled={extraNeedsMinOne}
                onPress={confirmExtraModal}
                style={styles.ctaFlex}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <SelectModal
        visible={replacePicker === 'batter'}
        title="Select Incoming Batter"
        options={batterOptions}
        onSelect={(batter: number) => sendEvent({ type: 'change', batter })}
        onClose={() => setReplacePicker(null)}
      />
      <SelectModal
        visible={replacePicker === 'bowler'}
        title="Select Next Bowler"
        options={bowlerOptions}
        onSelect={(bowlerId: number) =>
          sendEvent({ type: 'change', bowler: bowlerId })
        }
        onClose={() => setReplacePicker(null)}
      />
    </View>
  );
};

export default LiveScoringScreen;
