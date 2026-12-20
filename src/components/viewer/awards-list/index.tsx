import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { Award, CircleDot, Hand } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import AwardCard from '../award-card';

import styles from './styles';
import type { AwardsListProps } from './interfaces';

const AWARD_SLOTS = [
  { key: 'batter', title: 'Best Batter', Icon: Award },
  { key: 'bowler', title: 'Best Bowler', Icon: CircleDot },
  { key: 'fielder', title: 'Best Fielder', Icon: Hand },
] as const;

export const AwardsList = memo(
  ({
    title = 'Match Awards',
    awards,
    playerTeamMap,
    onOpenPlayer,
  }: AwardsListProps) => {
    const visible = AWARD_SLOTS.filter(slot => Boolean(awards?.[slot.key]));
    if (!visible.length) return null;

    return (
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {visible.map(({ key, title: slotTitle, Icon }) => {
          const entry = awards?.[key];
          return (
            <AwardCard
              key={key}
              title={slotTitle}
              icon={
                <Icon
                  size={scale(18)}
                  color={Colors.indigo}
                  strokeWidth={2.2}
                />
              }
              award={entry}
              subtitle={entry ? playerTeamMap.get(entry.id)?.name : undefined}
              onPress={onOpenPlayer}
            />
          );
        })}
      </View>
    );
  },
);

export default AwardsList;
