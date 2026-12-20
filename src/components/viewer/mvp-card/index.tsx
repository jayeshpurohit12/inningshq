import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { ChevronRight, Trophy } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import { calcMvpPoints } from '../../../utils/cricket';
import GradientSurface from '../../common/gradient-surface';
import TeamCrest from '../../common/team-crest';

import styles from './styles';
import type { MvpCardProps } from './interfaces';

const GRADIENT_COLORS = [Colors.indigoDeep, Colors.indigo, Colors.indigoGrad4];

export const MvpCard = memo(
  ({ badge, award, teamName, onPress }: MvpCardProps) => {
    if (!award) return null;

    const points = calcMvpPoints(award);
    const runsLabel =
      award.balls > 0 ? `${award.runs} (${award.balls})` : award.runs;
    const bowlingLabel =
      award.wickets > 0 || award.conceded > 0
        ? `${award.wickets}/${award.conceded}`
        : '0';

    return (
      <GradientSurface
        colors={GRADIENT_COLORS}
        style={styles.outer}
        contentStyle={styles.inner}
        onPress={onPress ? () => onPress(award.id) : undefined}
        accessibilityLabel={`View ${award.name ?? badge} profile`}
      >
        <View style={styles.topRow}>
          <View style={styles.badge}>
            <Trophy size={scale(11)} color={Colors.indigo} strokeWidth={2.5} />
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
          <View style={styles.scorePill}>
            <Text style={styles.scorePillText}>{points} MVP pts</Text>
          </View>
        </View>

        <View style={styles.playerRow}>
          <View style={styles.avatarRing}>
            <TeamCrest
              name={award.name ?? `P${award.id}`}
              size={scale(52)}
              seed={award.id}
            />
          </View>
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {award.name ?? `Player #${award.id}`}
            </Text>
            {teamName ? (
              <Text style={styles.team} numberOfLines={1}>
                {teamName}
              </Text>
            ) : null}
          </View>
          {onPress ? (
            <ChevronRight
              size={scale(18)}
              color={Colors.lime}
              strokeWidth={2.4}
            />
          ) : null}
        </View>

        <View style={styles.statsStrip}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, styles.statLime]}>{runsLabel}</Text>
            <Text style={styles.statLabel}>Runs</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{bowlingLabel}</Text>
            <Text style={styles.statLabel}>Bowling</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{award.fielding}</Text>
            <Text style={styles.statLabel}>Fielding</Text>
          </View>
        </View>

        {award.reason ? (
          <Text style={styles.reason}>{award.reason}</Text>
        ) : null}
      </GradientSurface>
    );
  },
);

export default MvpCard;
