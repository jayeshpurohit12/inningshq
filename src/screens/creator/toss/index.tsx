import React, { memo, useMemo } from 'react';
import { Pressable, ScrollView, StatusBar, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Coins,
  Info,
  MapPin,
  Target,
  Zap,
} from 'lucide-react-native';
import ErrorState from '../../../components/common/error-state';
import PrimaryButton from '../../../components/common/primary-button';
import SelectModal from '../../../components/common/select-modal';
import StatusPill from '../../../components/common/status-pill';
import TeamCrest from '../../../components/common/team-crest';
import OverlayShareButton from '../../../components/creator/overlay-share-button';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { OVERS_OPTIONS } from '../../../constants/Tournament';

import styles from './styles';
import TossSkeleton from './skeleton/TossSkeleton';
import { useTossScreen } from './hooks';
import type {
  MatchupHeroProps,
  Props,
  StepProgressProps,
  TossTeamCardProps,
} from './interfaces';
import routes from '../../../routes';

const StepProgress = memo(({ tossDone }: StepProgressProps) => (
  <View style={styles.stepper}>
    <View style={styles.stepItem}>
      <View style={[styles.stepDot, tossDone && styles.stepDotDone]}>
        {tossDone ? (
          <Check size={scale(12)} color={Colors.textInverse} strokeWidth={3} />
        ) : (
          <Text style={styles.stepDotNum}>1</Text>
        )}
      </View>
      <Text style={styles.stepLabel} numberOfLines={1}>
        Toss & Decision
      </Text>
    </View>

    <View
      style={[styles.stepConnector, tossDone && styles.stepConnectorDone]}
    />

    <View style={styles.stepItem}>
      <View style={[styles.stepDot, !tossDone && styles.stepDotPending]}>
        <Text
          style={[styles.stepDotNum, !tossDone && styles.stepDotNumPending]}
        >
          2
        </Text>
      </View>
      <Text
        style={[styles.stepLabel, !tossDone && styles.stepLabelPending]}
        numberOfLines={1}
      >
        Opening Players
      </Text>
    </View>
  </View>
));

const MatchupHero = memo(
  ({
    matchId,
    stage,
    overs,
    ballType,
    venue,
    scheduleLabel,
    teamA,
    teamB,
    teamACaptain,
    teamBCaptain,
    teamACount,
    teamBCount,
    requiredSize,
    cupLoaded,
  }: MatchupHeroProps) => {
    const stageLabel =
      stage === 'final' ? 'FINAL' : stage === 'semi' ? 'SEMI-FINAL' : 'LEAGUE';
    const rulesParts = [
      overs ? `${overs} overs` : null,
      ballType ? (ballType === 'leather' ? 'Leather' : 'Tennis') : null,
    ].filter(Boolean);

    const warnA = cupLoaded && teamACount !== requiredSize;
    const warnB = cupLoaded && teamBCount !== requiredSize;

    return (
      <View style={styles.heroCard}>
        <View style={styles.heroHeader}>
          <View style={styles.heroStageBadge}>
            <Text style={styles.heroStageText}>{stageLabel}</Text>
          </View>
          {rulesParts.length > 0 ? (
            <Text style={styles.heroRulesText}>{rulesParts.join(' · ')}</Text>
          ) : null}
        </View>

        <View style={styles.vsRow}>
          <View style={styles.heroTeam}>
            <TeamCrest
              name={teamA?.name ?? 'A'}
              size={scale(54)}
              seed={teamA?.id ?? 1}
              imageUri={teamA?.icon}
            />
            <Text style={styles.heroTeamName} numberOfLines={2}>
              {teamA?.name ?? 'Team A'}
            </Text>
            {teamACaptain ? (
              <Text style={styles.heroTeamMeta} numberOfLines={1}>
                C · {teamACaptain}
              </Text>
            ) : null}
            {cupLoaded ? (
              <Text
                style={[styles.heroTeamMeta, warnA && styles.heroSquadWarn]}
                numberOfLines={1}
              >
                {teamACount} {teamACount === 1 ? 'player' : 'players'}
              </Text>
            ) : null}
          </View>

          <View style={styles.vsCenter}>
            <View style={styles.vsBadge}>
              <Text style={styles.vsText}>VS</Text>
            </View>
          </View>

          <View style={styles.heroTeam}>
            <TeamCrest
              name={teamB?.name ?? 'B'}
              size={scale(54)}
              seed={teamB?.id ?? 2}
              imageUri={teamB?.icon}
            />
            <Text style={styles.heroTeamName} numberOfLines={2}>
              {teamB?.name ?? 'Team B'}
            </Text>
            {teamBCaptain ? (
              <Text style={styles.heroTeamMeta} numberOfLines={1}>
                C · {teamBCaptain}
              </Text>
            ) : null}
            {cupLoaded ? (
              <Text
                style={[styles.heroTeamMeta, warnB && styles.heroSquadWarn]}
                numberOfLines={1}
              >
                {teamBCount} {teamBCount === 1 ? 'player' : 'players'}
              </Text>
            ) : null}
          </View>
        </View>

        {venue || scheduleLabel ? (
          <>
            <View style={styles.heroDivider} />
            <View style={styles.heroMetaRow}>
              {venue ? (
                <View style={styles.heroMetaItem}>
                  <MapPin
                    size={scale(12)}
                    color={Colors.lime}
                    strokeWidth={2.2}
                  />
                  <Text style={styles.heroMetaText} numberOfLines={1}>
                    {venue}
                  </Text>
                </View>
              ) : null}
              {scheduleLabel ? (
                <View style={styles.heroMetaItem}>
                  <Calendar
                    size={scale(12)}
                    color={Colors.whiteAlpha75}
                    strokeWidth={2.2}
                  />
                  <Text style={styles.heroMetaText} numberOfLines={1}>
                    {scheduleLabel}
                  </Text>
                </View>
              ) : null}
            </View>
          </>
        ) : null}

        {matchId ? (
          <>
            <View style={styles.heroDivider} />
            <View style={styles.heroOverlayRow}>
              <Text style={styles.heroOverlayLabel} numberOfLines={1}>
                Live stream overlay link
              </Text>
              <OverlayShareButton
                matchId={matchId}
                label={
                  teamA && teamB ? `${teamA.name} vs ${teamB.name}` : undefined
                }
              />
            </View>
          </>
        ) : null}
      </View>
    );
  },
);

const TossTeamCard = memo(
  ({
    team,
    captain,
    squadCount,
    selected,
    locked,
    fallbackLabel,
    seed,
    onPress,
  }: TossTeamCardProps) => (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled: locked }}
      accessibilityLabel={`Toss winner ${team?.name ?? fallbackLabel}`}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.teamCard,
        selected && styles.teamCardSelected,
        locked && styles.teamCardLocked,
        locked && selected && styles.teamCardLockedSelected,
        pressed && !locked && styles.teamCardPressed,
      ]}
    >
      <View style={[styles.radioBadge, selected && styles.radioBadgeSelected]}>
        {selected ? (
          <Check size={scale(12)} color={Colors.lime} strokeWidth={3} />
        ) : null}
      </View>
      <TeamCrest
        name={team?.name ?? fallbackLabel}
        size={scale(44)}
        seed={team?.id ?? seed}
        imageUri={team?.icon}
      />
      <Text style={styles.teamCardName} numberOfLines={2}>
        {team?.name ?? fallbackLabel}
      </Text>
      <Text style={styles.teamCardSub} numberOfLines={1}>
        {captain ? `C · ${captain}` : `${squadCount} players`}
      </Text>
    </Pressable>
  ),
);

export const TossScreen: React.FC<Props> = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const {
    cupId,
    cup,
    match,
    cupLoaded,
    teamA,
    teamB,
    teamACount,
    teamBCount,
    teamACaptain,
    teamBCaptain,
    winnerTeam,
    batFirst,
    bowlFirst,
    resolvedWinner,
    resolvedChoice,
    setChoice,
    coinNote,
    coinAnimStyle,
    alreadyTossed,
    isFinished,
    hasStartedInnings,
    shortTeam,
    requiredSize,
    matchOvers,
    canEditOvers,
    oversPickerOpen,
    setOversPickerOpen,
    savingOvers,
    handleUpdateOvers,
    scheduleLabel,
    saving,
    isLoading,
    hasError,
    errorMessage,
    pillLabel,
    ctaTitle,
    canPressCta,
    handleSelectTeamA,
    handleSelectTeamB,
    handleFlipCoin,
    handleConfirm,
    handleRetry,
  } = useTossScreen({ route, navigation });

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(14)),
    }),
    [insets.top],
  );
  const footerPadding = useMemo(
    () => ({
      paddingBottom: Math.max(
        insets.bottom + verticalScale(10),
        verticalScale(16),
      ),
    }),
    [insets.bottom],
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
          <Text style={styles.headerTitle} numberOfLines={1}>
            Start Match
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {cup?.name ?? 'Record toss & decision'}
          </Text>
        </View>
        <View
          style={[
            styles.stepPill,
            alreadyTossed && !hasStartedInnings && styles.stepPillDone,
            hasStartedInnings && !isFinished && styles.stepPillLive,
          ]}
        >
          <Text
            style={[
              styles.stepPillText,
              alreadyTossed && !hasStartedInnings && styles.stepPillTextDone,
              hasStartedInnings && !isFinished && styles.stepPillTextLive,
            ]}
          >
            {pillLabel}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <TossSkeleton />
      ) : hasError ? (
        <ErrorState
          title="Could not load match"
          message={errorMessage}
          onRetry={handleRetry}
        />
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Step Progress */}
            {!isFinished ? <StepProgress tossDone={alreadyTossed} /> : null}

            {/* Dark Broadcast Matchup Hero */}
            <MatchupHero
              matchId={route.params.matchId}
              stage={match?.stage}
              overs={matchOvers}
              ballType={cup?.ballType}
              venue={match?.venue || cup?.venue}
              scheduleLabel={scheduleLabel}
              teamA={teamA}
              teamB={teamB}
              teamACaptain={teamACaptain}
              teamBCaptain={teamBCaptain}
              teamACount={teamACount}
              teamBCount={teamBCount}
              requiredSize={requiredSize}
              cupLoaded={cupLoaded}
            />

            {/* Already Tossed Lock Banner */}
            {alreadyTossed && winnerTeam ? (
              <View style={styles.lockedCard}>
                <CheckCircle2
                  size={scale(18)}
                  color={Colors.success}
                  strokeWidth={2.2}
                />
                <View style={styles.noticeBody}>
                  <Text style={styles.noticeTitle}>Toss already recorded</Text>
                  <Text style={styles.noticeText}>
                    {winnerTeam.name} won the toss and elected to{' '}
                    {resolvedChoice} first.
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Knockout Overs Selector (Semi-Final / Final before toss) */}
            {canEditOvers ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change match overs"
                disabled={savingOvers}
                onPress={() => setOversPickerOpen(true)}
                style={({ pressed }) => [
                  styles.lockedCard,
                  pressed && styles.teamCardPressed,
                ]}
              >
                <Zap
                  size={scale(18)}
                  color={Colors.indigo}
                  strokeWidth={2.3}
                />
                <View style={styles.noticeBody}>
                  <Text style={styles.noticeTitle}>
                    {match?.stage === 'final' ? 'Final Overs' : 'Semi-Final Overs'}
                  </Text>
                  <Text style={styles.noticeText}>
                    {matchOvers} {matchOvers === 1 ? 'over' : 'overs'} per innings
                    {match?.overs ? ' · Custom' : ' · Tournament default'}
                  </Text>
                </View>
                <View style={styles.noticeBtn}>
                  <Text style={styles.noticeBtnText}>
                    {savingOvers ? 'Saving…' : 'Change'}
                  </Text>
                </View>
              </Pressable>
            ) : null}

            {/* Squad Readiness Guard */}
            {shortTeam && !alreadyTossed ? (
              <View style={styles.noticeCard}>
                <AlertCircle
                  size={scale(18)}
                  color={Colors.warning}
                  strokeWidth={2.2}
                />
                <View style={styles.noticeBody}>
                  <Text style={styles.noticeTitle}>
                    {shortTeam.count < requiredSize
                      ? 'Squad needs players'
                      : 'Squad has extra players'}
                  </Text>
                  <Text style={styles.noticeText}>
                    {shortTeam.team.name} has {shortTeam.count} of {requiredSize}{' '}
                    players.{' '}
                    {shortTeam.count < requiredSize
                      ? `Add ${requiredSize - shortTeam.count} more to start.`
                      : `Remove ${shortTeam.count - requiredSize} to start.`}
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    navigation.navigate(routes.ADD_TEAM, {
                      cupId,
                      teamId: shortTeam.team.id,
                    })
                  }
                  style={styles.noticeBtn}
                >
                  <Text style={styles.noticeBtnText}>Edit Team</Text>
                </Pressable>
              </View>
            ) : null}

            {/* Toss Winner — One-Tap Team Cards */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Who won the toss?</Text>
                {!alreadyTossed && teamA && teamB ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Flip digital coin"
                    onPress={handleFlipCoin}
                    style={({ pressed }) => [
                      styles.coinBtn,
                      pressed && styles.coinBtnPressed,
                    ]}
                  >
                    <Animated.View style={coinAnimStyle}>
                      <Coins
                        size={scale(13)}
                        color={Colors.indigo}
                        strokeWidth={2.3}
                      />
                    </Animated.View>
                    <Text style={styles.coinBtnText}>Flip coin</Text>
                  </Pressable>
                ) : null}
              </View>

              {coinNote ? (
                <View style={styles.coinFeedback}>
                  <Coins
                    size={scale(13)}
                    color={Colors.indigo}
                    strokeWidth={2.2}
                  />
                  <Text style={styles.coinFeedbackText}>{coinNote}</Text>
                </View>
              ) : null}

              <View style={styles.teamPickRow}>
                <TossTeamCard
                  team={teamA}
                  captain={teamACaptain}
                  squadCount={teamACount}
                  selected={resolvedWinner === teamA?.id}
                  locked={alreadyTossed}
                  fallbackLabel="Team A"
                  seed={1}
                  onPress={handleSelectTeamA}
                />
                <TossTeamCard
                  team={teamB}
                  captain={teamBCaptain}
                  squadCount={teamBCount}
                  selected={resolvedWinner === teamB?.id}
                  locked={alreadyTossed}
                  fallbackLabel="Team B"
                  seed={2}
                  onPress={handleSelectTeamB}
                />
              </View>
            </View>

            {/* Decision Toggle */}
            <View style={styles.card}>
              <Text style={[styles.cardTitle, styles.cardTitleSpaced]}>
                Elected to
              </Text>
              <View style={styles.decisionRow}>
                {(['bat', 'bowl'] as const).map(opt => {
                  const active = resolvedChoice === opt;
                  const Icon = opt === 'bat' ? Zap : Target;
                  return (
                    <Pressable
                      key={opt}
                      accessibilityRole="radio"
                      accessibilityLabel={`Elect to ${opt}`}
                      accessibilityState={{
                        checked: active,
                        disabled: alreadyTossed,
                      }}
                      disabled={alreadyTossed}
                      onPress={() => setChoice(opt)}
                      style={({ pressed }) => [
                        styles.decisionCard,
                        active && styles.decisionCardSelected,
                        alreadyTossed && styles.decisionCardLocked,
                        alreadyTossed &&
                          active &&
                          styles.decisionCardLockedSelected,
                        pressed && !alreadyTossed && styles.decisionCardPressed,
                      ]}
                    >
                      <View
                        style={[
                          styles.decisionIconBox,
                          active && styles.decisionIconBoxSelected,
                        ]}
                      >
                        <Icon
                          size={scale(16)}
                          color={active ? Colors.lime : Colors.indigo}
                          strokeWidth={2.3}
                        />
                      </View>
                      <View style={styles.decisionBody}>
                        <Text
                          style={[
                            styles.decisionTitle,
                            active && styles.decisionTitleSelected,
                          ]}
                        >
                          {opt === 'bat' ? 'Bat' : 'Bowl'}
                        </Text>
                        <Text
                          style={[
                            styles.decisionSub,
                            active && styles.decisionSubSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {opt === 'bat' ? 'Set the target' : 'Chase target'}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Innings Assignment Preview */}
            <View style={styles.card}>
              <Text style={[styles.cardTitle, styles.cardTitleSpaced]}>
                Innings Assignment
              </Text>

              {winnerTeam ? (
                <Text style={styles.summaryLine}>
                  {winnerTeam.name} won the toss and elected to {resolvedChoice}{' '}
                  first.
                </Text>
              ) : null}

              <View style={styles.assignRow}>
                <TeamCrest
                  name={batFirst?.name ?? 'A'}
                  size={scale(34)}
                  seed={batFirst?.id ?? 1}
                  imageUri={batFirst?.icon}
                />
                <View style={styles.assignTextWrap}>
                  <Text style={styles.assignName} numberOfLines={1}>
                    {batFirst?.name ?? '—'}
                  </Text>
                  <Text style={styles.assignRole}>1st innings · Batting</Text>
                </View>
                <StatusPill label="Bat first" tone="lime" />
              </View>

              <View style={[styles.assignRow, styles.assignRowLast]}>
                <TeamCrest
                  name={bowlFirst?.name ?? 'B'}
                  size={scale(34)}
                  seed={bowlFirst?.id ?? 2}
                  imageUri={bowlFirst?.icon}
                />
                <View style={styles.assignTextWrap}>
                  <Text style={styles.assignName} numberOfLines={1}>
                    {bowlFirst?.name ?? '—'}
                  </Text>
                  <Text style={styles.assignRole}>1st innings · Fielding</Text>
                </View>
                <StatusPill label="Bowl first" tone="indigo" />
              </View>
            </View>

            {!alreadyTossed ? (
              <View style={styles.hintRow}>
                <Info
                  size={scale(13)}
                  color={Colors.textMuted}
                  strokeWidth={2}
                />
                <Text style={styles.hintText}>
                  Toss result is locked once confirmed and opens player
                  selection.
                </Text>
              </View>
            ) : null}
          </ScrollView>

          {/* Pinned Bottom Action Bar */}
          <View style={[styles.bottomBar, footerPadding]}>
            <PrimaryButton
              title={ctaTitle}
              variant="lime"
              loading={saving}
              disabled={!canPressCta}
              onPress={handleConfirm}
              style={styles.cta}
            />
          </View>

          <SelectModal
            visible={oversPickerOpen}
            title={
              match?.stage === 'final'
                ? 'Final overs per innings'
                : 'Semi-Final overs per innings'
            }
            options={OVERS_OPTIONS}
            selectedValue={matchOvers}
            onSelect={v => {
              setOversPickerOpen(false);
              handleUpdateOvers(v);
            }}
            onClose={() => setOversPickerOpen(false)}
          />
        </>
      )}
    </View>
  );
};

export default TossScreen;
