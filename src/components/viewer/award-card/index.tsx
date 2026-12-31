import React, { memo, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import PlayerAvatar from '../../common/player-avatar';

import styles from './styles';
import type { AwardCardProps, AwardTone } from './interfaces';

const PILL_BG_MAP: Record<AwardTone, object> = {
  amber: styles.pillAmber,
  indigo: styles.pillIndigo,
  emerald: styles.pillEmerald,
  lime: styles.pillLime,
};

const TITLE_TEXT_MAP: Record<AwardTone, object> = {
  amber: styles.titleTextAmber,
  indigo: styles.titleTextIndigo,
  emerald: styles.titleTextEmerald,
  lime: styles.titleTextLime,
};

export const AwardCard = memo(
  ({
    title,
    icon,
    award,
    highlight = false,
    tone = 'indigo',
    metricLabel,
    metricSub,
    avatarUri,
    subtitle,
    onPress,
  }: AwardCardProps) => {
    const awardId = award?.id;
    const handlePress = useCallback(() => {
      if (
        onPress &&
        awardId !== undefined &&
        Number.isSafeInteger(awardId) &&
        awardId > 0
      ) {
        onPress(awardId);
      }
    }, [onPress, awardId]);

    if (!award) return null;

    const resolvedAvatar = avatarUri ?? award.avatar;

    const content = (
      <>
        <View style={styles.headerRow}>
          <View style={[styles.titlePill, PILL_BG_MAP[tone]]}>
            {icon}
            <Text style={[styles.titleText, TITLE_TEXT_MAP[tone]]}>
              {title}
            </Text>
          </View>
          {metricLabel ? (
            <View style={styles.metricRow}>
              <Text style={styles.metricValue}>{metricLabel}</Text>
              {metricSub ? (
                <Text style={styles.metricSub}>{metricSub}</Text>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={styles.playerRow}>
          <PlayerAvatar
            name={award.name ?? `P${award.id}`}
            imageUri={resolvedAvatar}
            size={scale(48)}
            seed={award.id}
            ring="subtle"
          />
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {award.name ?? `Player #${award.id}`}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {onPress ? (
            <ChevronRight
              size={scale(17)}
              color={Colors.textMuted}
              strokeWidth={2.2}
            />
          ) : null}
        </View>

        {award.reason ? (
          <>
            <View style={styles.divider} />
            <Text style={styles.reason} numberOfLines={2}>
              {award.reason}
            </Text>
          </>
        ) : null}
      </>
    );

    if (!onPress) {
      return (
        <View style={[styles.card, highlight && styles.highlight]}>
          {content}
        </View>
      );
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${award.name ?? title} profile`}
        onPress={handlePress}
        style={({ pressed }) => [
          styles.card,
          highlight && styles.highlight,
          pressed && styles.cardPressed,
        ]}
      >
        {content}
      </Pressable>
    );
  },
);

export default AwardCard;
