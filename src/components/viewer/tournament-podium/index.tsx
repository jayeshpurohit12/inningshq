import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { Trophy } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import type { Team } from '../../../types/api';
import TeamCrest from '../../common/team-crest';

import styles from './styles';
import type { TournamentPodiumProps } from './interfaces';

interface PodiumSlotProps {
  team: Team;
  rank: 1 | 2 | 3;
}

const PodiumSlot = memo(({ team, rank }: PodiumSlotProps) => {
  const isFirst = rank === 1;
  const isSecond = rank === 2;
  const crestSize = isFirst ? scale(62) : isSecond ? scale(46) : scale(42);
  const label = isFirst ? 'Champion' : isSecond ? 'Runner-Up' : '3rd Place';

  return (
    <View
      style={[styles.col, isFirst && styles.colFirst]}
      accessibilityLabel={`${rank === 1 ? '1st' : rank === 2 ? '2nd' : '3rd'} place: ${team.name}, ${label}`}
    >
      {isFirst ? (
        <View style={styles.crownWrap}>
          <Trophy
            size={scale(10)}
            color={Colors.textOnLime}
            strokeWidth={2.7}
          />
          <Text style={styles.crownText}>Winners</Text>
        </View>
      ) : null}

      <View
        style={[
          styles.crestRingBase,
          isFirst
            ? styles.crestRingFirst
            : isSecond
              ? styles.crestRingSecond
              : styles.crestRingThird,
        ]}
      >
        <TeamCrest
          name={team.name}
          size={crestSize}
          seed={team.id}
          imageUri={team.icon}
        />
      </View>

      <Text
        style={[styles.teamName, isFirst && styles.teamNameFirst]}
        numberOfLines={2}
        ellipsizeMode="tail"
        adjustsFontSizeToFit
        minimumFontScale={0.8}
      >
        {team.name}
      </Text>

      <View
        style={[
          styles.step,
          isFirst
            ? styles.stepFirst
            : isSecond
              ? styles.stepSecond
              : styles.stepThird,
        ]}
      >
        <Text style={[styles.rankNum, isFirst && styles.rankNumFirst]}>
          {rank}
        </Text>
        <Text
          style={[styles.rankLabel, isFirst && styles.rankLabelFirst]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
    </View>
  );
});

export const TournamentPodium = memo(
  ({ champion, runnerUp, thirdPlace }: TournamentPodiumProps) => {
    if (!champion) return null;

    return (
      <View
        style={styles.row}
        accessibilityLabel="Tournament podium"
      >
        {runnerUp ? <PodiumSlot team={runnerUp} rank={2} /> : null}
        <PodiumSlot team={champion} rank={1} />
        {thirdPlace ? <PodiumSlot team={thirdPlace} rank={3} /> : null}
      </View>
    );
  },
);

export default TournamentPodium;
