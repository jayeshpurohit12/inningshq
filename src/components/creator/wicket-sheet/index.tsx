import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertCircle,
  AlertOctagon,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Hand,
  Shield,
  Target,
  UserMinus,
  X,
  Zap,
} from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import type { ExtraType, Player, WicketType } from '../../../types/api';
import { formatRoleLabel, teamInitials } from '../../../utils/cricket';
import PrimaryButton from '../../common/primary-button';
import SelectModal, { type SelectOption } from '../../common/select-modal';

import styles from './styles';
import type { WicketSheetProps } from './interfaces';

const InitialsAvatar = memo(
  ({ name, size }: { name: string; size: number }) => (
    <View
      style={[
        styles.avatarDot,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.avatarDotText, { fontSize: size * 0.38 }]}>
        {teamInitials(name)}
      </Text>
    </View>
  ),
);

type DeliveryExtra = 'legal' | Exclude<ExtraType, 'penalty'>;

const DISMISSALS: ReadonlyArray<{
  value: WicketType;
  label: string;
  Icon: typeof Hand;
}> = [
  { value: 'caught', label: 'Caught', Icon: Hand },
  { value: 'bowled', label: 'Bowled', Icon: Target },
  { value: 'lbw', label: 'LBW', Icon: Shield },
  { value: 'stumped', label: 'Stumped', Icon: Zap },
  { value: 'runOut', label: 'Run Out', Icon: ArrowLeftRight },
  { value: 'hitWicket', label: 'Hit Wicket', Icon: UserMinus },
];

const RUN_OUT_EXTRAS: ReadonlyArray<{ value: DeliveryExtra; label: string }> = [
  { value: 'legal', label: 'Legal' },
  { value: 'wide', label: 'Wide' },
  { value: 'noBall', label: 'No Ball' },
  { value: 'bye', label: 'Bye' },
  { value: 'legBye', label: 'Leg Bye' },
];

const WIDE_ALLOWED_DISMISSALS: ReadonlySet<WicketType> = new Set([
  'stumped',
  'hitWicket',
  'runOut',
]);

const RUN_CHIPS = [0, 1, 2, 3, 4] as const;

export const WicketSheet = memo(
  ({
    visible,
    isFreeHit,
    currentBalls,
    totalBalls,
    currentWickets,
    maxWickets,
    currentRuns,
    target,
    striker,
    partner,
    currentBowler,
    availableBatters,
    retiredBatterIds,
    requireIncoming = true,
    fieldingTeam,
    eligibleBowlers,
    loading,
    onClose,
    onConfirm,
  }: WicketSheetProps) => {
    const insets = useSafeAreaInsets();

    const [kind, setKind] = useState<WicketType>(
      isFreeHit ? 'runOut' : 'caught',
    );
    const [outId, setOutId] = useState<number | null>(striker?.id ?? null);
    const [fielderId, setFielderId] = useState<number | null>(null);
    const [delivery, setDelivery] = useState<DeliveryExtra>('legal');
    const [runs, setRuns] = useState<number>(0);
    const [offBat, setOffBat] = useState<boolean>(true);
    const [incomingId, setIncomingId] = useState<number | null>(null);
    const [nextBowlerId, setNextBowlerId] = useState<number | null>(null);
    const [picker, setPicker] = useState<
      null | 'fielder' | 'incoming' | 'bowler'
    >(null);

    const wasVisibleRef = useRef(false);

    useEffect(() => {
      const opening = visible && !wasVisibleRef.current;
      wasVisibleRef.current = visible;
      if (!opening) return;
      setKind(isFreeHit ? 'runOut' : 'caught');
      setOutId(striker?.id ?? null);
      // Never silently pre-assign a catcher/keeper — force explicit selection.
      setFielderId(null);
      setDelivery('legal');
      setRuns(0);
      setOffBat(true);
      setIncomingId(
        requireIncoming && availableBatters.length === 1
          ? availableBatters[0].id
          : null,
      );
      setNextBowlerId(
        eligibleBowlers.length === 1 ? eligibleBowlers[0].id : null,
      );
      setPicker(null);
    }, [
      visible,
      isFreeHit,
      striker?.id,
      requireIncoming,
      availableBatters,
      eligibleBowlers,
    ]);

    const visibleDismissals = useMemo(
      () =>
        isFreeHit ? DISMISSALS.filter(d => d.value === 'runOut') : DISMISSALS,
      [isFreeHit],
    );

    const handleSelectKind = (next: WicketType) => {
      setKind(next);
      if (next !== 'runOut') {
        setOutId(striker?.id ?? null);
        setRuns(0);
        setOffBat(true);
        if (!WIDE_ALLOWED_DISMISSALS.has(next)) {
          setDelivery('legal');
        } else if (delivery !== 'legal' && delivery !== 'wide') {
          setDelivery('legal');
        }
      }
      if (!['caught', 'stumped', 'runOut'].includes(next)) {
        setFielderId(null);
      } else if (next !== kind) {
        setFielderId(null);
      }
    };

    const handleSelectDelivery = (next: DeliveryExtra) => {
      setDelivery(next);
      if ((next === 'bye' || next === 'legBye') && runs === 0) {
        setRuns(1);
      }
      if (next !== 'noBall') {
        setOffBat(true);
      }
    };

    const effectiveExtra: Exclude<ExtraType, 'penalty'> | undefined =
      delivery === 'legal' ? undefined : delivery;
    const isIllegal = delivery === 'wide' || delivery === 'noBall';
    const effectiveRuns = kind === 'runOut' ? runs : 0;
    const totalAdded = effectiveRuns + Number(isIllegal);

    const isAllOut = maxWickets > 0 && currentWickets + 1 >= maxWickets;
    const isFinalBall =
      !isIllegal && totalBalls > 0 && currentBalls + 1 >= totalBalls;
    const closesInnings = isAllOut || isFinalBall;
    const isOverEnd =
      !closesInnings &&
      !isIllegal &&
      totalBalls > 0 &&
      (currentBalls + 1) % 6 === 0;

    const targetReached =
      kind === 'runOut' && target > 0 && currentRuns + totalAdded >= target;
    const byeNeedsRuns =
      kind === 'runOut' &&
      (delivery === 'bye' || delivery === 'legBye') &&
      effectiveRuns === 0;

    const needsCatcher = kind === 'caught';
    const needsKeeper = kind === 'stumped';
    const needsFielder = needsCatcher || needsKeeper;
    const supportsFielder =
      kind === 'caught' || kind === 'stumped' || kind === 'runOut';
    const needsIncoming =
      !closesInnings && requireIncoming && availableBatters.length > 0;
    const showIncomingPicker = !closesInnings && availableBatters.length > 0;
    const needsBowler = isOverEnd && eligibleBowlers.length > 0;

    const fielderOptions = useMemo<SelectOption<number>[]>(
      () =>
        fieldingTeam.map(p => ({
          value: p.id,
          label:
            kind === 'caught' && p.id === currentBowler?.id
              ? `${p.name} (C & B)`
              : p.name,
          subtitle:
            p.id === currentBowler?.id
              ? 'Current bowler'
              : formatRoleLabel(p.role),
        })),
      [fieldingTeam, kind, currentBowler?.id],
    );

    const batterOptions = useMemo<SelectOption<number>[]>(
      () =>
        availableBatters.map(p => {
          const isReturning = Boolean(retiredBatterIds?.has(p.id));
          return {
            value: p.id,
            label: isReturning ? `${p.name} (Returning)` : p.name,
            subtitle: isReturning
              ? 'Retired hurt · can resume'
              : formatRoleLabel(p.role),
          };
        }),
      [availableBatters, retiredBatterIds],
    );

    const bowlerOptions = useMemo<SelectOption<number>[]>(
      () =>
        eligibleBowlers.map(b => ({
          value: b.id,
          label: b.name,
          subtitle: b.oversLabel,
        })),
      [eligibleBowlers],
    );

    const findPlayer = (list: Player[], id: number | null) =>
      list.find(p => p.id === id) ?? null;

    const outPlayer =
      outId === striker?.id
        ? striker
        : outId === partner?.id
        ? partner
        : striker;
    const selectedFielder = findPlayer(fieldingTeam, fielderId);
    const selectedIncoming = findPlayer(availableBatters, incomingId);
    const selectedNextBowler = eligibleBowlers.find(b => b.id === nextBowlerId);
    const isCaughtAndBowled =
      kind === 'caught' &&
      Boolean(currentBowler) &&
      fielderId === currentBowler?.id;

    // Live human-readable scorecard dismissal line
    const dismissalPreview = useMemo(() => {
      const batterName = outPlayer?.name ?? 'Batter';
      const bowlerName = currentBowler?.name ?? 'Bowler';
      const fName = selectedFielder?.name;
      if (kind === 'caught') {
        if (isCaughtAndBowled) return `${batterName} c & b ${bowlerName}`;
        return fName
          ? `${batterName} c ${fName} b ${bowlerName}`
          : `${batterName} c (select catcher) b ${bowlerName}`;
      }
      if (kind === 'stumped') {
        const wNote = delivery === 'wide' ? ' · Wide' : '';
        return fName
          ? `${batterName} st ${fName} b ${bowlerName}${wNote}`
          : `${batterName} st (select keeper) b ${bowlerName}${wNote}`;
      }
      if (kind === 'bowled') return `${batterName} b ${bowlerName}`;
      if (kind === 'lbw') return `${batterName} lbw b ${bowlerName}`;
      if (kind === 'hitWicket') {
        const wNote = delivery === 'wide' ? ' · Wide' : '';
        return `${batterName} hit wicket b ${bowlerName}${wNote}`;
      }
      const runNote = totalAdded > 0 ? ` · +${totalAdded}r` : '';
      return fName
        ? `${batterName} run out (${fName})${runNote}`
        : `${batterName} run out${runNote}`;
    }, [
      outPlayer?.name,
      currentBowler?.name,
      selectedFielder?.name,
      kind,
      isCaughtAndBowled,
      delivery,
      totalAdded,
    ]);

    const missingReason = useMemo(() => {
      if (!outId) return 'Select the dismissed batter';
      if (targetReached) {
        return 'Runs reach the target — record as normal runs instead';
      }
      if (byeNeedsRuns) return 'Bye / Leg Bye requires at least 1 run';
      if (needsCatcher && !fielderId) return 'Select who took the catch';
      if (needsKeeper && !fielderId) {
        return 'Select the wicket-keeper / fielder';
      }
      if (needsIncoming && !incomingId) return 'Select the incoming batter';
      if (needsBowler && !nextBowlerId) return 'Select the next bowler';
      return null;
    }, [
      outId,
      targetReached,
      byeNeedsRuns,
      needsCatcher,
      needsKeeper,
      fielderId,
      needsIncoming,
      incomingId,
      needsBowler,
      nextBowlerId,
    ]);

    const canSubmit = !missingReason && !loading;

    const sheetBottomPadding = {
      paddingBottom: Math.max(
        insets.bottom + verticalScale(10),
        verticalScale(16),
      ),
    };

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <View style={styles.headerIcon}>
                  <AlertOctagon
                    size={scale(18)}
                    color={Colors.wicket}
                    strokeWidth={2.4}
                  />
                </View>
                <View style={styles.headerText}>
                  <Text style={styles.title}>
                    {isFreeHit
                      ? 'Free Hit — Run Out'
                      : isOverEnd
                      ? 'Wicket at Over End'
                      : 'Record Wicket'}
                  </Text>
                  <Text style={styles.subtitle}>
                    {isFreeHit
                      ? 'Only Run Out is allowed on a free hit'
                      : 'Choose how the wicket fell and confirm'}
                  </Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close wicket sheet"
                hitSlop={8}
                onPress={onClose}
                style={styles.closeBtn}
              >
                <X
                  size={scale(16)}
                  color={Colors.textPrimary}
                  strokeWidth={2.4}
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {/* Live Scorecard Preview */}
              <View style={styles.previewBanner}>
                <View style={styles.previewBadge}>
                  <Text style={styles.previewBadgeText}>W</Text>
                </View>
                <Text style={styles.previewText} numberOfLines={2}>
                  {dismissalPreview}
                </Text>
              </View>

              {/* Step 1: How did the wicket fall? */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>
                  How did the wicket fall?
                </Text>
                <View style={styles.kindGrid}>
                  {visibleDismissals.map(({ value, label, Icon }) => {
                    const active = kind === value;
                    return (
                      <Pressable
                        key={value}
                        accessibilityRole="radio"
                        accessibilityLabel={label}
                        accessibilityState={{ checked: active }}
                        onPress={() => handleSelectKind(value)}
                        style={[
                          styles.kindChip,
                          isFreeHit && styles.kindChipWide,
                          active && styles.kindChipActive,
                        ]}
                      >
                        <Icon
                          size={scale(16)}
                          color={active ? Colors.wicket : Colors.textSecondary}
                          strokeWidth={2.3}
                        />
                        <Text
                          style={[
                            styles.kindChipText,
                            active && styles.kindChipTextActive,
                          ]}
                          numberOfLines={1}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Step 2A: Catcher / Keeper / Fielder */}
              {supportsFielder ? (
                <View style={styles.section}>
                  <View style={styles.sectionLabelRow}>
                    <Text
                      style={[styles.sectionLabel, styles.sectionLabelNoMargin]}
                    >
                      {kind === 'caught'
                        ? 'Who took the catch?'
                        : kind === 'stumped'
                        ? 'Wicket-keeper / Fielder'
                        : 'Fielder'}
                    </Text>
                    {needsFielder ? (
                      <Text style={styles.requiredTag}>REQUIRED</Text>
                    ) : fielderId ? (
                      <Pressable hitSlop={8} onPress={() => setFielderId(null)}>
                        <Text style={styles.clearLink}>Clear</Text>
                      </Pressable>
                    ) : (
                      <Text style={styles.optionalTag}>OPTIONAL</Text>
                    )}
                  </View>

                  {kind === 'caught' && currentBowler ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Caught and bowled by ${currentBowler.name}`}
                      onPress={() => setFielderId(currentBowler.id)}
                      style={[
                        styles.cbBtn,
                        isCaughtAndBowled && styles.cbBtnActive,
                      ]}
                    >
                      <View style={styles.cbBtnLeft}>
                        <CircleDot
                          size={scale(16)}
                          color={Colors.indigo}
                          strokeWidth={2.3}
                        />
                        <View>
                          <Text style={styles.cbTitle}>
                            Caught & Bowled ({currentBowler.name})
                          </Text>
                          <Text style={styles.cbSub}>
                            Tap if the bowler caught it
                          </Text>
                        </View>
                      </View>
                      <View style={styles.cbTag}>
                        <Text style={styles.cbTagText}>
                          {isCaughtAndBowled ? '✓ C&B' : 'C&B'}
                        </Text>
                      </View>
                    </Pressable>
                  ) : null}

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      kind === 'caught'
                        ? 'Select catcher'
                        : kind === 'stumped'
                        ? 'Select wicket-keeper'
                        : 'Select fielder'
                    }
                    onPress={() => setPicker('fielder')}
                    style={[
                      styles.pickerCard,
                      needsFielder && !fielderId && styles.pickerCardMissing,
                      Boolean(fielderId) && styles.pickerCardSelected,
                    ]}
                  >
                    {selectedFielder ? (
                      <InitialsAvatar
                        name={selectedFielder.name}
                        size={scale(30)}
                      />
                    ) : (
                      <Hand
                        size={scale(18)}
                        color={needsFielder ? Colors.wicket : Colors.textMuted}
                        strokeWidth={2.2}
                      />
                    )}
                    <View style={styles.pickerCardBody}>
                      <Text
                        style={[
                          styles.pickerCardValue,
                          !selectedFielder && styles.pickerCardPlaceholder,
                        ]}
                        numberOfLines={1}
                      >
                        {selectedFielder
                          ? selectedFielder.name
                          : kind === 'caught'
                          ? 'Tap to pick catcher name…'
                          : kind === 'stumped'
                          ? 'Tap to pick keeper name…'
                          : 'Skip or pick fielder…'}
                      </Text>
                      {selectedFielder ? (
                        <Text style={styles.pickerCardSub}>
                          {isCaughtAndBowled
                            ? 'Caught & Bowled'
                            : formatRoleLabel(selectedFielder.role)}
                        </Text>
                      ) : null}
                    </View>
                    <ChevronRight
                      size={scale(17)}
                      color={Colors.textMuted}
                      strokeWidth={2.2}
                    />
                  </Pressable>
                </View>
              ) : null}

              {/* Step 2B: Legal vs Wide toggle for Stumped / Hit Wicket */}
              {kind === 'stumped' || kind === 'hitWicket' ? (
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Delivery Type</Text>
                  <View style={styles.toggleRow}>
                    {(
                      [
                        ['legal', 'Legal Ball'],
                        ['wide', 'Wide (+1)'],
                      ] as const
                    ).map(([val, label]) => {
                      const active = delivery === val;
                      return (
                        <Pressable
                          key={val}
                          onPress={() => handleSelectDelivery(val)}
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
                            {label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {/* Step 2C: Full Run Out details */}
              {kind === 'runOut' ? (
                <>
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Who is run out?</Text>
                    <View style={styles.twoCol}>
                      {[
                        { player: striker, roleLabel: 'Striker' },
                        { player: partner, roleLabel: 'Non-striker' },
                      ]
                        .filter(
                          (
                            item,
                          ): item is { player: Player; roleLabel: string } =>
                            Boolean(item.player),
                        )
                        .map(({ player, roleLabel }) => {
                          const active = outId === player.id;
                          return (
                            <Pressable
                              key={player.id}
                              accessibilityRole="radio"
                              accessibilityLabel={`Run out ${player.name}`}
                              accessibilityState={{ checked: active }}
                              onPress={() => setOutId(player.id)}
                              style={[
                                styles.batterCard,
                                active && styles.batterCardActive,
                              ]}
                            >
                              <InitialsAvatar
                                name={player.name}
                                size={scale(28)}
                              />
                              <View style={styles.batterBody}>
                                <Text
                                  style={styles.batterName}
                                  numberOfLines={1}
                                >
                                  {player.name}
                                </Text>
                                <Text style={styles.batterRole}>
                                  {roleLabel}
                                </Text>
                              </View>
                              <View
                                style={[
                                  styles.radioDot,
                                  active && styles.radioDotActive,
                                ]}
                              >
                                {active ? (
                                  <Check
                                    size={scale(11)}
                                    color={Colors.textInverse}
                                    strokeWidth={3}
                                  />
                                ) : null}
                              </View>
                            </Pressable>
                          );
                        })}
                    </View>
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Delivery Type</Text>
                    <View style={styles.pillRow}>
                      {RUN_OUT_EXTRAS.map(opt => {
                        const active = delivery === opt.value;
                        return (
                          <Pressable
                            key={opt.value}
                            onPress={() => handleSelectDelivery(opt.value)}
                            style={[styles.pill, active && styles.pillActive]}
                          >
                            <Text
                              style={[
                                styles.pillText,
                                active && styles.pillTextActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>
                      Completed Runs Before Wicket
                    </Text>
                    <View style={styles.pillRow}>
                      {RUN_CHIPS.map(r => {
                        const disabledRun =
                          (delivery === 'bye' || delivery === 'legBye') &&
                          r === 0;
                        const active = runs === r;
                        return (
                          <Pressable
                            key={r}
                            disabled={disabledRun}
                            onPress={() => setRuns(r)}
                            style={[
                              styles.runChip,
                              active && styles.runChipActive,
                              disabledRun && styles.pillDisabled,
                            ]}
                          >
                            <Text
                              style={[
                                styles.runChipText,
                                active && styles.runChipTextActive,
                              ]}
                            >
                              {r}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    {delivery === 'bye' || delivery === 'legBye' ? (
                      <Text style={styles.helperNote}>
                        Bye / Leg Bye requires at least 1 completed run.
                      </Text>
                    ) : null}
                    {targetReached ? (
                      <View style={styles.warnCard}>
                        <AlertCircle
                          size={scale(14)}
                          color={Colors.wicket}
                          strokeWidth={2.3}
                        />
                        <Text style={styles.warnText}>
                          Target ({target}) is reached with +{totalAdded}{' '}
                          run(s). Record the winning runs normally instead of a
                          wicket.
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {delivery === 'noBall' ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionLabel}>
                        Were runs scored off the bat?
                      </Text>
                      <View style={styles.toggleRow}>
                        {[
                          { val: true, label: 'Yes (off bat)' },
                          { val: false, label: 'No (extra)' },
                        ].map(opt => (
                          <Pressable
                            key={String(opt.val)}
                            onPress={() => setOffBat(opt.val)}
                            style={[
                              styles.toggleBtn,
                              offBat === opt.val && styles.toggleBtnActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.toggleText,
                                offBat === opt.val && styles.toggleTextActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ) : null}
                </>
              ) : null}

              {/* Step 3: Next Players or Innings Closed */}
              {closesInnings ? (
                <View style={styles.closingCard}>
                  <CheckCircle2
                    size={scale(18)}
                    color={Colors.success}
                    strokeWidth={2.3}
                  />
                  <Text style={styles.closingText}>
                    {isAllOut
                      ? 'Final wicket — the innings will close automatically.'
                      : 'Final ball of the innings — it will close automatically.'}
                  </Text>
                </View>
              ) : (
                <>
                  {showIncomingPicker ? (
                    <View style={styles.section}>
                      <View style={styles.sectionLabelRow}>
                        <Text
                          style={[
                            styles.sectionLabel,
                            styles.sectionLabelNoMargin,
                          ]}
                        >
                          Incoming Batter
                        </Text>
                        <Text
                          style={
                            needsIncoming
                              ? styles.requiredTag
                              : styles.optionalTag
                          }
                        >
                          {needsIncoming ? 'REQUIRED' : 'ASK NEXT'}
                        </Text>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Select incoming batter"
                        onPress={() => setPicker('incoming')}
                        style={[
                          styles.pickerCard,
                          needsIncoming &&
                            !incomingId &&
                            styles.pickerCardMissing,
                          Boolean(incomingId) && styles.pickerCardSelected,
                        ]}
                      >
                        {selectedIncoming ? (
                          <InitialsAvatar
                            name={selectedIncoming.name}
                            size={scale(30)}
                          />
                        ) : null}
                        <View style={styles.pickerCardBody}>
                          <Text
                            style={[
                              styles.pickerCardValue,
                              !selectedIncoming && styles.pickerCardPlaceholder,
                            ]}
                            numberOfLines={1}
                          >
                            {selectedIncoming
                              ? selectedIncoming.name
                              : 'Select next batter…'}
                          </Text>
                          {selectedIncoming ? (
                            <Text style={styles.pickerCardSub}>
                              {formatRoleLabel(selectedIncoming.role)}
                            </Text>
                          ) : null}
                        </View>
                        <ChevronRight
                          size={scale(17)}
                          color={Colors.textMuted}
                          strokeWidth={2.2}
                        />
                      </Pressable>
                    </View>
                  ) : null}

                  {needsBowler ? (
                    <View style={styles.section}>
                      <View style={styles.sectionLabelRow}>
                        <Text
                          style={[
                            styles.sectionLabel,
                            styles.sectionLabelNoMargin,
                          ]}
                        >
                          Next Bowler (Over Complete)
                        </Text>
                        <Text style={styles.requiredTag}>REQUIRED</Text>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Select next bowler"
                        onPress={() => setPicker('bowler')}
                        style={[
                          styles.pickerCard,
                          !nextBowlerId && styles.pickerCardMissing,
                          Boolean(nextBowlerId) && styles.pickerCardSelected,
                        ]}
                      >
                        {selectedNextBowler ? (
                          <InitialsAvatar
                            name={selectedNextBowler.name}
                            size={scale(30)}
                          />
                        ) : null}
                        <View style={styles.pickerCardBody}>
                          <Text
                            style={[
                              styles.pickerCardValue,
                              !selectedNextBowler &&
                                styles.pickerCardPlaceholder,
                            ]}
                            numberOfLines={1}
                          >
                            {selectedNextBowler
                              ? selectedNextBowler.name
                              : 'Select bowler for next over…'}
                          </Text>
                          {selectedNextBowler ? (
                            <Text style={styles.pickerCardSub}>
                              {selectedNextBowler.oversLabel}
                            </Text>
                          ) : null}
                        </View>
                        <ChevronRight
                          size={scale(17)}
                          color={Colors.textMuted}
                          strokeWidth={2.2}
                        />
                      </Pressable>
                    </View>
                  ) : null}
                </>
              )}
            </ScrollView>

            {/* Footer */}
            <View style={[styles.footer, sheetBottomPadding]}>
              {missingReason ? (
                <Text style={styles.missingHint}>{missingReason}</Text>
              ) : null}
              <PrimaryButton
                title={
                  closesInnings ? 'Confirm Wicket & Close' : 'Confirm Wicket'
                }
                variant="danger"
                loading={loading}
                disabled={!canSubmit}
                onPress={() => {
                  if (!outId || !canSubmit) return;
                  onConfirm({
                    wicket: kind,
                    out: outId,
                    fielder: supportsFielder
                      ? fielderId ?? undefined
                      : undefined,
                    incomingBatter: showIncomingPicker
                      ? incomingId ?? undefined
                      : undefined,
                    nextBowler: needsBowler
                      ? nextBowlerId ?? undefined
                      : undefined,
                    runs: effectiveRuns,
                    ...(effectiveExtra ? { extra: effectiveExtra } : {}),
                    ...(delivery === 'noBall' ? { offBat } : {}),
                  });
                }}
                style={styles.cta}
              />
            </View>
          </Pressable>
        </Pressable>

        <SelectModal
          visible={picker === 'fielder'}
          title={
            kind === 'caught'
              ? 'Who took the catch?'
              : kind === 'stumped'
              ? 'Wicket-keeper / Fielder'
              : 'Select Fielder'
          }
          options={fielderOptions}
          selectedValue={fielderId}
          onSelect={setFielderId}
          onClose={() => setPicker(null)}
        />
        <SelectModal
          visible={picker === 'incoming'}
          title="Incoming Batter"
          options={batterOptions}
          selectedValue={incomingId}
          onSelect={setIncomingId}
          onClose={() => setPicker(null)}
        />
        <SelectModal
          visible={picker === 'bowler'}
          title="Next Bowler"
          options={bowlerOptions}
          selectedValue={nextBowlerId}
          onSelect={setNextBowlerId}
          onClose={() => setPicker(null)}
        />
      </Modal>
    );
  },
);

export default WicketSheet;
