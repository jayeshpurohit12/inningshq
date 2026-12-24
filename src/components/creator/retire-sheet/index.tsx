import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertCircle,
  Check,
  ChevronRight,
  HeartPulse,
  UserMinus,
  UserX,
  X,
} from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import type { Player, RetireKind } from '../../../types/api';
import { formatRoleLabel } from '../../../utils/cricket';
import PrimaryButton from '../../common/primary-button';
import SelectModal, { type SelectOption } from '../../common/select-modal';

import styles from './styles';
import type { RetireSheetProps } from './interfaces';

export const RetireSheet = memo(
  ({
    visible,
    striker,
    partner,
    currentWickets,
    maxWickets,
    unusedBatters,
    retiredHurtBatters,
    onClose,
    onConfirm,
  }: RetireSheetProps) => {
    const insets = useSafeAreaInsets();
    const [batterId, setBatterId] = useState<number | null>(
      striker?.id ?? partner?.id ?? null,
    );
    const [kind, setKind] = useState<RetireKind>('retiredHurt');
    const [incomingId, setIncomingId] = useState<number | null>(null);
    const [pickerOpen, setPickerOpen] = useState(false);

    const wasVisibleRef = useRef(false);
    useEffect(() => {
      const opening = visible && !wasVisibleRef.current;
      wasVisibleRef.current = visible;
      if (!opening) return;
      setBatterId(striker?.id ?? partner?.id ?? null);
      setKind('retiredHurt');
      setIncomingId(null);
      setPickerOpen(false);
    }, [visible, striker?.id, partner?.id]);

    const creasePlayers = useMemo(
      () =>
        [
          { player: striker, roleLabel: 'Striker' },
          { player: partner, roleLabel: 'Non-striker' },
        ].filter((item): item is { player: Player; roleLabel: string } =>
          Boolean(item.player),
        ),
      [striker, partner],
    );

    const replacementOptions = useMemo<SelectOption<number>[]>(() => {
      const unusedOpts = unusedBatters.map(p => ({
        value: p.id,
        label: p.name,
        subtitle: formatRoleLabel(p.role),
      }));
      const returningOpts = retiredHurtBatters.map(p => ({
        value: p.id,
        label: `${p.name} (Returning)`,
        subtitle: 'Retired hurt · can resume',
      }));
      return [...unusedOpts, ...returningOpts];
    }, [unusedBatters, retiredHurtBatters]);

    const selectedIncoming = useMemo(
      () =>
        [...unusedBatters, ...retiredHurtBatters].find(
          p => p.id === incomingId,
        ) ?? null,
      [unusedBatters, retiredHurtBatters, incomingId],
    );

    const willCloseInnings =
      (kind === 'retiredOut' &&
        maxWickets > 0 &&
        currentWickets + 1 >= maxWickets) ||
      (kind === 'retiredHurt' &&
        unusedBatters.length === 0 &&
        retiredHurtBatters.length === 0);

    const willPromptLastBatter =
      !willCloseInnings &&
      unusedBatters.length === 0 &&
      retiredHurtBatters.length > 0;

    const sheetPadding = useMemo(
      () => ({
        paddingBottom: Math.max(
          insets.bottom + verticalScale(12),
          verticalScale(18),
        ),
      }),
      [insets.bottom],
    );

    const handleConfirm = () => {
      if (!batterId) return;
      onConfirm({
        batter: batterId,
        kind,
        ...(!willCloseInnings && incomingId
          ? { incomingBatter: incomingId }
          : {}),
      });
    };

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable style={[styles.sheet, sheetPadding]} onPress={() => {}}>
            <View style={styles.handle} />

            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <View style={styles.headerIcon}>
                  <UserMinus
                    size={scale(18)}
                    color={Colors.warning}
                    strokeWidth={2.3}
                  />
                </View>
                <View style={styles.headerText}>
                  <Text style={styles.title}>Retire Batter</Text>
                  <Text style={styles.subtitle}>
                    Striker or non-striker can retire
                  </Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close retire sheet"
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
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Who is retiring?</Text>
                <View style={styles.twoCol}>
                  {creasePlayers.map(({ player, roleLabel }) => {
                    const active = batterId === player.id;
                    return (
                      <Pressable
                        key={player.id}
                        accessibilityRole="radio"
                        accessibilityLabel={`Retire ${player.name}`}
                        accessibilityState={{ checked: active }}
                        onPress={() => setBatterId(player.id)}
                        style={[
                          styles.batterCard,
                          active && styles.batterCardActive,
                        ]}
                      >
                        <View style={styles.batterBody}>
                          <Text style={styles.batterName} numberOfLines={1}>
                            {player.name}
                          </Text>
                          <Text style={styles.batterRole}>{roleLabel}</Text>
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
                <Text style={styles.sectionLabel}>Retirement type</Text>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel="Retired Hurt"
                  accessibilityState={{ checked: kind === 'retiredHurt' }}
                  onPress={() => setKind('retiredHurt')}
                  style={[
                    styles.kindCard,
                    kind === 'retiredHurt' && styles.kindCardHurtActive,
                  ]}
                >
                  <View style={styles.kindIconBox}>
                    <HeartPulse
                      size={scale(16)}
                      color={Colors.warning}
                      strokeWidth={2.3}
                    />
                  </View>
                  <View style={styles.kindBody}>
                    <Text style={styles.kindTitle}>Retired Hurt (Not Out)</Text>
                    <Text style={styles.kindDesc}>
                      No wicket added. Batter can return at any wicket or at the
                      last wicket.
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel="Retired Out"
                  accessibilityState={{ checked: kind === 'retiredOut' }}
                  onPress={() => setKind('retiredOut')}
                  style={[
                    styles.kindCard,
                    kind === 'retiredOut' && styles.kindCardOutActive,
                  ]}
                >
                  <View style={styles.kindIconBox}>
                    <UserX
                      size={scale(16)}
                      color={Colors.wicket}
                      strokeWidth={2.3}
                    />
                  </View>
                  <View style={styles.kindBody}>
                    <Text style={styles.kindTitle}>Retired Out (Wicket)</Text>
                    <Text style={styles.kindDesc}>
                      Counts as a wicket with no bowler credit. Batter cannot
                      return.
                    </Text>
                  </View>
                </Pressable>
              </View>

              {willCloseInnings ? (
                <View style={styles.closingCard}>
                  <AlertCircle
                    size={scale(16)}
                    color={Colors.warning}
                    strokeWidth={2.3}
                  />
                  <Text style={styles.closingText}>
                    No other batters are available — the innings will close
                    immediately.
                  </Text>
                </View>
              ) : willPromptLastBatter ? (
                <View style={styles.closingCard}>
                  <AlertCircle
                    size={scale(16)}
                    color={Colors.warning}
                    strokeWidth={2.3}
                  />
                  <Text style={styles.closingText}>
                    You will be asked right after whether the retired-hurt
                    batter is returning to bat.
                  </Text>
                </View>
              ) : replacementOptions.length > 0 ? (
                <View style={styles.section}>
                  <View style={styles.sectionLabelRow}>
                    <Text style={styles.sectionLabel}>Incoming Batter</Text>
                    <Text style={styles.optionalTag}>OPTIONAL</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Select incoming batter"
                    onPress={() => setPickerOpen(true)}
                    style={[
                      styles.pickerCard,
                      Boolean(selectedIncoming) && styles.pickerCardSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pickerValue,
                        !selectedIncoming && styles.pickerPlaceholder,
                      ]}
                      numberOfLines={1}
                    >
                      {selectedIncoming
                        ? selectedIncoming.name
                        : 'Pick now or after retiring…'}
                    </Text>
                    <ChevronRight
                      size={scale(16)}
                      color={Colors.textMuted}
                      strokeWidth={2.2}
                    />
                  </Pressable>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.footer}>
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={onClose}
                style={styles.flex}
              />
              <PrimaryButton
                title={
                  kind === 'retiredOut'
                    ? 'Confirm Retired Out'
                    : 'Confirm Retired Hurt'
                }
                variant={kind === 'retiredOut' ? 'danger' : 'indigo'}
                disabled={!batterId}
                onPress={handleConfirm}
                style={styles.flex}
              />
            </View>
          </Pressable>
        </Pressable>

        <SelectModal
          visible={pickerOpen}
          title="Incoming Batter"
          options={replacementOptions}
          onSelect={id => setIncomingId(id)}
          onClose={() => setPickerOpen(false)}
        />
      </Modal>
    );
  },
);

export default RetireSheet;
