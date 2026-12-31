import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  GitFork,
  Info,
  Lock,
  Medal,
  SlidersHorizontal,
  Swords,
} from 'lucide-react-native';
import { CreatorCupsApi } from '../../../apis/creator/cups';
import BracketPreview from '../../../components/common/bracket-preview';
import PrimaryButton from '../../../components/common/primary-button';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import {
  hasTournamentStarted,
  isTournamentFinished,
} from '../../../constants/Tournament';
import { useCupDetailsQuery } from '../../../hooks/useTournamentQueries';
import type { PlayoffFormat } from '../../../types/api';
import { getErrorMessage } from '../../../utils/error';
import { patchCupMetaInCaches } from '../../../utils/queryCache';

import styles from './styles';
import type { FormatOption, FormatTileProps, Props } from './interfaces';
import routes from '../../../routes';

const OPTIONS: readonly FormatOption[] = [
  {
    format: 'top4',
    title: 'Top 4',
    tag: '1v3 · 2v4',
    summary:
      'Top four teams advance. 1st plays 3rd and 2nd plays 4th; winners meet in the Final.',
    minTeams: 4,
    Icon: GitFork,
  },
  {
    format: 'top3',
    title: 'Top 3',
    tag: '1 Bye · 2v3',
    summary:
      '1st seed goes straight to the Final. 2nd plays 3rd in the eliminator for the other spot.',
    minTeams: 3,
    Icon: Medal,
  },
  {
    format: 'standard',
    title: 'Standard',
    tag: '1v4 · 2v3',
    summary:
      'Classic knockout seeding. 1st faces 4th and 2nd faces 3rd; winners meet in the Final.',
    minTeams: 4,
    Icon: Swords,
  },
  {
    format: 'custom',
    title: 'Custom',
    tag: 'Manual picks',
    summary:
      'You pick qualifying teams and knockout pairings after all league matches finish.',
    minTeams: 2,
    Icon: SlidersHorizontal,
  },
];

const FormatTile = memo(
  ({ option, active, disabled, onSelect }: FormatTileProps) => {
    const { Icon } = option;
    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: active, disabled }}
        disabled={disabled}
        onPress={() => onSelect(option.format)}
        style={({ pressed }) => [
          styles.tile,
          active && styles.tileActive,
          pressed && !disabled && styles.tilePressed,
          disabled && !active && styles.tileDisabled,
        ]}
      >
        <View style={styles.tileTop}>
          <View style={[styles.iconBox, active && styles.iconBoxActive]}>
            <Icon
              size={scale(17)}
              color={active ? Colors.lime : Colors.indigo}
              strokeWidth={2.2}
            />
          </View>
          <View
            style={[styles.checkCircle, active && styles.checkCircleActive]}
          >
            {active ? (
              <Check
                size={scale(12)}
                color={Colors.textOnLime}
                strokeWidth={3.2}
              />
            ) : null}
          </View>
        </View>
        <Text style={styles.tileTitle}>{option.title}</Text>
        <Text style={[styles.tileTag, active && styles.tileTagActive]}>
          {option.tag}
        </Text>
      </Pressable>
    );
  },
);

export const PlayoffFormatScreen: React.FC<Props> = ({ route, navigation }) => {
  const { cupId } = route.params;
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: cup } = useCupDetailsQuery(cupId);
  const [selected, setSelected] = useState<PlayoffFormat>(
    cup?.format ?? 'top4',
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (cup?.format) setSelected(cup.format);
  }, [cup?.format]);

  const isFinished = isTournamentFinished(cup);
  const locked = hasTournamentStarted(cup?.fixtures) || isFinished;
  const activeOption = useMemo(
    () => OPTIONS.find(o => o.format === selected) ?? OPTIONS[0],
    [selected],
  );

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

  const handleSelect = useCallback((format: PlayoffFormat) => {
    setSelected(format);
  }, []);

  const saveAndContinue = useCallback(async () => {
    if (locked || cup?.format === selected) {
      navigation.navigate(routes.SCHEDULE_MATCH, { cupId });
      return;
    }
    setSaving(true);
    try {
      const updatedCup = await CreatorCupsApi.updateCup(cupId, {
        format: selected,
      });
      patchCupMetaInCaches(queryClient, updatedCup);
      navigation.navigate(routes.SCHEDULE_MATCH, { cupId });
    } catch (err) {
      Alert.alert('Could not update format', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }, [locked, cup?.format, selected, navigation, cupId, queryClient]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Minimalist Top Bar */}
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
            Playoff Format
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {cup?.name ?? 'Tournament knockout rules'}
          </Text>
        </View>
        {locked ? (
          <View style={styles.lockPill}>
            <Lock size={scale(11)} color={Colors.warning} strokeWidth={2.4} />
            <Text style={styles.lockText}>Locked</Text>
          </View>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Live Broadcast Bracket Preview */}
        <Animated.View
          entering={FadeInDown.duration(260)}
          style={styles.bracketWrap}
        >
          <BracketPreview format={selected} />
        </Animated.View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Knockout Format</Text>
          <Text style={styles.sectionHint}>
            {locked ? 'Fixtures scheduled' : 'Tap to preview'}
          </Text>
        </View>

        {/* Compact 2x2 Selector Grid */}
        <View style={styles.grid}>
          {OPTIONS.map(opt => (
            <FormatTile
              key={opt.format}
              option={opt}
              active={selected === opt.format}
              disabled={locked}
              onSelect={handleSelect}
            />
          ))}
        </View>

        {/* Concise Selected Format Explanation */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIconWrap}>
            <Info size={scale(14)} color={Colors.indigo} strokeWidth={2.4} />
          </View>
          <View style={styles.summaryBody}>
            <Text style={styles.summaryTitle}>
              {activeOption.title} · Minimum {activeOption.minTeams} teams
            </Text>
            <Text style={styles.summaryText}>
              {locked
                ? 'Format is locked because fixtures are already scheduled for this tournament.'
                : activeOption.summary}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Pinned Bottom CTA */}
      <View style={[styles.bottomBar, footerPadding]}>
        <PrimaryButton
          title={
            isFinished
              ? 'Tournament Completed'
              : locked
                ? 'Continue to Schedule'
                : 'Save & Continue'
          }
          disabled={isFinished}
          variant="lime"
          loading={saving}
          onPress={saveAndContinue}
          style={styles.cta}
        />
      </View>
    </View>
  );
};

export default PlayoffFormatScreen;
