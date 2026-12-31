import React, { memo, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, Trophy } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import { calcMvpPoints } from '../../../utils/cricket';
import PlayerAvatar from '../../common/player-avatar';
import TeamCrest from '../../common/team-crest';

import styles from './styles';
import type { MvpCardProps } from './interfaces';

export const MvpCard = memo(
  ({ badge, award, teamName, team, avatarUri, onPress }: MvpCardProps) => {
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

    const points = calcMvpPoints(award);
    const runsLabel =
      award.balls > 0 ? `${award.runs} (${award.balls})` : String(award.runs);
    const bowlingLabel =
      award.wickets > 0 || award.conceded > 0
        ? `${award.wickets}/${award.conceded}`
        : '—';
    const resolvedTeamName = team?.name ?? teamName;
    const resolvedAvatar = avatarUri ?? award.avatar;

    const body = (
      <>
        <View style={styles.topRow}>
          <View style={styles.badge}>
            <Trophy
              size={scale(11)}
              color={Colors.lime}
              strokeWidth={2.5}
            />
            <Text style={styles.badgeText} numberOfLines={1}>
              {badge}
            </Text>
          </View>
          <View style={styles.scorePill}>
            <Text style={styles.scorePillText}>{points} PTS</Text>
          </View>
        </View>

        <View style={styles.playerRow}>
          <PlayerAvatar
            name={award.name ?? `P${award.id}`}
            imageUri={resolvedAvatar}
            size={scale(80)}
            height={scale(94)}
            shape="rounded"
            seed={award.id}
            ring="subtle"
          />
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={2}>
              {award.name ?? `Player #${award.id}`}
            </Text>
            {resolvedTeamName ? (
              <View style={styles.teamRow}>
                {team ? (
                  <TeamCrest
                    name={team.name}
                    size={scale(18)}
                    seed={team.id}
                    imageUri={team.icon}
                  />
                ) : null}
                <Text style={styles.teamText} numberOfLines={1}>
                  {resolvedTeamName}
                </Text>
              </View>
            ) : null}
            {onPress ? (
              <View style={styles.profilePill}>
                <Text style={styles.profilePillText}>View Profile</Text>
                <ChevronRight
                  size={scale(13)}
                  color={Colors.indigo}
                  strokeWidth={2.5}
                />
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.statsStrip}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, styles.statAccent]}>
              {runsLabel}
            </Text>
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
          <Text style={styles.reason} numberOfLines={2}>
            {award.reason}
          </Text>
        ) : null}
      </>
    );

    if (!onPress) {
      return <View style={styles.card}>{body}</View>;
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${award.name ?? badge} profile`}
        onPress={handlePress}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        {body}
      </Pressable>
    );
  },
);

export default MvpCard;
