import React, { memo } from 'react';
import { Text, View } from 'react-native';
import TeamCrest from '../../common/team-crest';

import styles from './styles';
import type { AwardCardProps } from './interfaces';

export const AwardCard = memo(
  ({ title, icon, award, highlight = false }: AwardCardProps) => {
    if (!award) return null;
    return (
      <View style={[styles.card, highlight && styles.highlight]}>
        <View style={styles.icon}>{icon}</View>
        <TeamCrest
          name={award.name ?? `P${award.id}`}
          size={40}
          seed={award.id}
        />
        <View style={styles.info}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.name}>{award.name ?? `Player #${award.id}`}</Text>
          <Text style={styles.reason}>{award.reason}</Text>
        </View>
      </View>
    );
  },
);

export default AwardCard;
