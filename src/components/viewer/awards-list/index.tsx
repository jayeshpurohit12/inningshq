import React, { memo, useMemo } from 'react';
import { Text, View } from 'react-native';
import { Award, CircleDot, Hand } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import type { AwardEntry } from '../../../types/api';
import AwardCard from '../award-card';
import type { AwardTone } from '../award-card/interfaces';

import styles from './styles';
import type { AwardsListProps } from './interfaces';

interface AwardSlot {
  key: 'batter' | 'bowler' | 'fielder';
  title: string;
  icon: React.ReactNode;
  tone: AwardTone;
  metric: (entry: AwardEntry) => { label: string; sub: string };
}

const AWARD_SLOTS: ReadonlyArray<AwardSlot> = [
  {
    key: 'batter',
    title: 'Best Batter',
    icon: <Award size={scale(11)} color={Colors.warning} strokeWidth={2.5} />,
    tone: 'amber',
    metric: e => ({ label: String(e.runs), sub: 'RUNS' }),
  },
  {
    key: 'bowler',
    title: 'Best Bowler',
    icon: (
      <CircleDot size={scale(11)} color={Colors.indigo} strokeWidth={2.5} />
    ),
    tone: 'indigo',
    metric: e => ({ label: `${e.wickets}/${e.conceded}`, sub: 'WKTS' }),
  },
  {
    key: 'fielder',
    title: 'Best Fielder',
    icon: <Hand size={scale(11)} color={Colors.success} strokeWidth={2.5} />,
    tone: 'emerald',
    metric: e => ({ label: String(e.fielding), sub: 'DISM' }),
  },
];

export const AwardsList = memo(
  ({
    title = 'Match Awards',
    awards,
    playerTeamMap,
    playerAvatarMap,
    onOpenPlayer,
  }: AwardsListProps) => {
    const visible = useMemo(
      () => AWARD_SLOTS.filter(slot => Boolean(awards?.[slot.key])),
      [awards],
    );
    if (!visible.length) return null;

    return (
      <View>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.countPill}>
            {visible.length} {visible.length === 1 ? 'Honor' : 'Honors'}
          </Text>
        </View>
        <View style={styles.list}>
          {visible.map(({ key, title: slotTitle, icon, tone, metric }) => {
            const entry = awards?.[key];
            if (!entry) return null;
            const { label, sub } = metric(entry);
            return (
              <AwardCard
                key={key}
                title={slotTitle}
                tone={tone}
                icon={icon}
                award={entry}
                avatarUri={entry.avatar ?? playerAvatarMap?.get(entry.id)}
                subtitle={playerTeamMap.get(entry.id)?.name}
                metricLabel={label}
                metricSub={sub}
                onPress={onOpenPlayer}
              />
            );
          })}
        </View>
      </View>
    );
  },
);

export default AwardsList;
