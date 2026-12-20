import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { formatMatchDate, formatMatchTime } from '../../../utils/cricket';
import StatusPill from '../../common/status-pill';
import TeamCrest from '../../common/team-crest';

import styles from './styles';
import type { MatchCardProps } from './interfaces';
export const MatchCard = memo(
  ({
    teamAName,
    teamBName,
    scoreA,
    scoreB,
    cupName,
    stageLabel,
    status,
    time,
    venue,
    ctaLabel,
    onPress,
  }: MatchCardProps) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        status === 'live' && styles.liveBorder,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.topRow}>
        <StatusPill
          label={
            status === 'live'
              ? 'LIVE'
              : status === 'finished'
              ? 'FINAL'
              : 'UPCOMING'
          }
          tone={
            status === 'live'
              ? 'live'
              : status === 'finished'
              ? 'indigo'
              : 'muted'
          }
        />
        <Text style={styles.meta} numberOfLines={1}>
          {[cupName, stageLabel].filter(Boolean).join(' • ')}
        </Text>
      </View>

      <View style={styles.teamRow}>
        <View style={styles.teamLeft}>
          <TeamCrest name={teamAName} size={30} />
          <Text style={styles.teamName} numberOfLines={1}>
            {teamAName}
          </Text>
        </View>
        <Text style={styles.score}>
          {scoreA ?? (status === 'scheduled' ? '' : '—')}
        </Text>
      </View>

      <View style={styles.teamRow}>
        <View style={styles.teamLeft}>
          <TeamCrest name={teamBName} size={30} />
          <Text style={styles.teamName} numberOfLines={1}>
            {teamBName}
          </Text>
        </View>
        <Text style={styles.score}>
          {scoreB ?? (status === 'scheduled' ? '' : '—')}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerMeta} numberOfLines={1}>
          {status === 'scheduled'
            ? `${formatMatchDate(time ?? null)} • ${formatMatchTime(
                time ?? null,
              )}`
            : venue ?? ''}
        </Text>
        {ctaLabel ? (
          <View style={styles.ctaPill}>
            <Text style={styles.ctaText}>{ctaLabel}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  ),
);

export default MatchCard;
