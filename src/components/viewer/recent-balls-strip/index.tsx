import React, { memo, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { RecentDelivery } from '../../../types/api';
import { formatBallLabel } from '../../../utils/cricket';

import styles from './styles';
import type { RecentBallsStripProps } from './interfaces';

interface OverGroup {
  over: number;
  runs: number;
  wickets: number;
  balls: RecentDelivery[];
}

export function getOverNumber(d: RecentDelivery): number {
  const isIllegal =
    d.extra === 'wide' || d.extra === 'noBall' || d.extra === 'penalty';
  if (d.balls <= 0) return 1;
  return isIllegal
    ? Math.floor(d.balls / 6) + 1
    : Math.floor((d.balls - 1) / 6) + 1;
}

/**
 * Groups deliveries over-by-over, ordered **most recent → oldest**:
 * - Leftmost group = latest over
 * - Leftmost chip inside each group = latest delivery
 */
export function groupRecentByOver(balls: RecentDelivery[]): OverGroup[] {
  const map = new Map<number, OverGroup>();
  // Iterate newest → oldest so both groups and balls inside each group are newest-first.
  for (let i = balls.length - 1; i >= 0; i -= 1) {
    const d = balls[i];
    const over = getOverNumber(d);
    let group = map.get(over);
    if (!group) {
      group = { over, runs: 0, wickets: 0, balls: [] };
      map.set(over, group);
    }
    group.balls.push(d);
    group.runs += d.total;
    if (d.wicket) group.wickets += 1;
  }
  return [...map.values()].sort((a, b) => b.over - a.over);
}

export const RecentBallsStrip = memo(
  ({ balls, label = 'Recent Overs' }: RecentBallsStripProps) => {
    const groups = useMemo(() => groupRecentByOver(balls), [balls]);
    if (!groups.length) return null;

    return (
      <View style={styles.wrap}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{label}</Text>
          <Text style={styles.hint}>Latest first</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {groups.map((group, groupIdx) => {
            const isLatestOver = groupIdx === 0;
            const summary =
              group.wickets > 0
                ? `${group.runs}r·${group.wickets}W`
                : `${group.runs}r`;

            return (
              <React.Fragment key={group.over}>
                {groupIdx > 0 ? <View style={styles.divider} /> : null}
                <View style={styles.overGroup}>
                  <View
                    style={[
                      styles.overBadge,
                      isLatestOver && styles.overBadgeLatest,
                    ]}
                  >
                    <Text
                      style={[
                        styles.overLabel,
                        isLatestOver && styles.overLabelLatest,
                      ]}
                    >
                      OV {group.over}
                    </Text>
                    <Text
                      style={[
                        styles.overRuns,
                        isLatestOver && styles.overRunsLatest,
                      ]}
                    >
                      {summary}
                    </Text>
                  </View>

                  <View style={styles.ballsRow}>
                    {group.balls.map((d, ballIdx) => {
                      const batRuns = d.batRuns ?? (!d.extra ? d.total : 0);
                      const isWicket = Boolean(d.wicket);
                      const isSix = !isWicket && batRuns === 6;
                      const isFour = !isWicket && batRuns === 4;
                      const isExtra =
                        !isWicket && !isSix && !isFour && Boolean(d.extra);
                      const isLatestBall = isLatestOver && ballIdx === 0;

                      return (
                        <View
                          key={`${group.over}-${d.balls}-${ballIdx}`}
                          style={[
                            styles.chip,
                            isFour && styles.four,
                            isSix && styles.six,
                            isWicket && styles.wicket,
                            isExtra && styles.extra,
                            isLatestBall &&
                              !isFour &&
                              !isSix &&
                              !isWicket &&
                              styles.chipLatest,
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              (isSix || isWicket) && styles.lightText,
                              isFour && styles.darkText,
                            ]}
                          >
                            {formatBallLabel(d)}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              </React.Fragment>
            );
          })}
        </ScrollView>
      </View>
    );
  },
);

export default RecentBallsStrip;
