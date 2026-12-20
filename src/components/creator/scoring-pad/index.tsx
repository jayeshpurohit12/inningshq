import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AlertOctagon, Undo2 } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import styles from './styles';
import type { ExtraKey, ScoringPadProps } from './interfaces';

const RunKey = memo(
  ({
    label,
    sub,
    tone = 'default',
    onPress,
    disabled,
    wide = false,
  }: {
    label: string;
    sub?: string;
    tone?: 'default' | 'dot' | 'four' | 'six';
    onPress: () => void;
    disabled?: boolean;
    wide?: boolean;
  }) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sub ? `${label} ${sub}` : `${label} runs`}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        wide && styles.keyWide,
        tone === 'dot' && styles.keyDot,
        tone === 'four' && styles.keyFour,
        tone === 'six' && styles.keySix,
        pressed && !disabled && styles.keyPressed,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.keyText,
          tone === 'four' && styles.keyTextFour,
          tone === 'six' && styles.keyTextSix,
        ]}
      >
        {label}
      </Text>
      {sub ? (
        <Text
          style={[
            styles.keySub,
            tone === 'four' && styles.keySubFour,
            tone === 'six' && styles.keySubSix,
          ]}
        >
          {sub}
        </Text>
      ) : null}
    </Pressable>
  ),
);

const EXTRAS: ReadonlyArray<{ key: ExtraKey; label: string; sub: string }> = [
  { key: 'wide', label: 'WD', sub: 'Wide' },
  { key: 'noBall', label: 'NB', sub: 'No ball' },
  { key: 'bye', label: 'B', sub: 'Bye' },
  { key: 'legBye', label: 'LB', sub: 'Leg bye' },
];

export const ScoringPad = memo(
  ({
    disabled,
    undoDisabled,
    isFreeHit,
    onRun,
    onSevenPlus,
    onExtra,
    onWicket,
    onUndo,
  }: ScoringPadProps) => (
    <View style={styles.container}>
      <View style={styles.row}>
        <RunKey
          label="0"
          sub="Dot"
          tone="dot"
          onPress={() => onRun(0)}
          disabled={disabled}
        />
        <RunKey label="1" onPress={() => onRun(1)} disabled={disabled} />
        <RunKey label="2" onPress={() => onRun(2)} disabled={disabled} />
      </View>

      <View style={styles.row}>
        <RunKey label="3" onPress={() => onRun(3)} disabled={disabled} />
        <RunKey
          label="4"
          sub="Four"
          tone="four"
          onPress={() => onRun(4)}
          disabled={disabled}
        />
        <RunKey label="5" onPress={() => onRun(5)} disabled={disabled} />
      </View>

      <View style={styles.row}>
        <RunKey
          label="6"
          sub="Six"
          tone="six"
          onPress={() => onRun(6)}
          disabled={disabled}
        />
        <RunKey
          label="7+"
          sub="Custom runs"
          onPress={onSevenPlus}
          disabled={disabled}
          wide
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.extrasRow}>
        {EXTRAS.map(({ key, label, sub }) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={sub}
            disabled={disabled}
            onPress={() => onExtra(key)}
            style={({ pressed }) => [
              styles.extraBtn,
              pressed && !disabled && styles.keyPressed,
              disabled && styles.disabled,
            ]}
          >
            <Text style={styles.extraText}>{label}</Text>
            <Text style={styles.extraSub}>{sub}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.actionRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Penalty 5 runs"
          disabled={disabled}
          onPress={() => onExtra('penalty')}
          style={({ pressed }) => [
            styles.extraBtn,
            styles.penaltyBtn,
            pressed && !disabled && styles.keyPressed,
            disabled && styles.disabled,
          ]}
        >
          <Text style={styles.extraText}>+5 Pen</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isFreeHit
              ? 'Record wicket on free hit (Run Out only)'
              : 'Record wicket'
          }
          disabled={disabled}
          onPress={onWicket}
          style={({ pressed }) => [
            styles.wicketBtn,
            pressed && !disabled && styles.keyPressed,
            disabled && styles.disabled,
          ]}
        >
          <AlertOctagon
            size={scale(16)}
            color={Colors.textInverse}
            strokeWidth={2.4}
          />
          <Text style={styles.wicketText}>
            {isFreeHit ? 'RUN OUT' : 'WICKET'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Undo last action"
          disabled={undoDisabled}
          onPress={onUndo}
          style={({ pressed }) => [
            styles.extraBtn,
            styles.undoBtn,
            pressed && !undoDisabled && styles.keyPressed,
            undoDisabled && styles.disabled,
          ]}
        >
          <Undo2
            size={scale(15)}
            color={Colors.textPrimary}
            strokeWidth={2.3}
          />
          <Text style={styles.extraText}>Undo</Text>
        </Pressable>
      </View>
    </View>
  ),
);

export default ScoringPad;
