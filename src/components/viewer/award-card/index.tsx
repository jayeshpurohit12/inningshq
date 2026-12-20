import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import TeamCrest from '../../common/team-crest';

import styles from './styles';
import type { AwardCardProps } from './interfaces';

export const AwardCard = memo(
  ({
    title,
    icon,
    award,
    highlight = false,
    subtitle,
    onPress,
  }: AwardCardProps) => {
    if (!award) return null;

    const content = (
      <>
        <View style={[styles.iconBox, highlight && styles.iconBoxHighlight]}>
          {icon}
        </View>
        <TeamCrest
          name={award.name ?? `P${award.id}`}
          size={scale(38)}
          seed={award.id}
        />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.name} numberOfLines={1}>
            {award.name ?? `Player #${award.id}`}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
          <Text style={styles.reason} numberOfLines={2}>
            {award.reason}
          </Text>
        </View>
        {onPress ? (
          <ChevronRight
            size={scale(16)}
            color={Colors.textMuted}
            strokeWidth={2.2}
          />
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
        onPress={() => onPress(award.id)}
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
