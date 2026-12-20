import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Award, CircleDot, Hand } from 'lucide-react-native';
import { scale } from '../../../constants/Layout';
import Card from '../../../components/common/card';
import Header from '../../../components/common/header';
import PrimaryButton from '../../../components/common/primary-button';
import ScorecardView from '../../../components/common/scorecard-view';
import StatusPill from '../../../components/common/status-pill';
import TeamCrest from '../../../components/common/team-crest';
import AwardCard from '../../../components/viewer/award-card';
import Colors from '../../../constants/Colors';
import {
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import { formatOvers } from '../../../utils/cricket';

import styles from './styles';
import MatchResultSkeleton from './skeleton/MatchResultSkeleton';
import type { Props } from './interfaces';
import routes from '../../../routes';
export const MatchResultScreen: React.FC<Props> = ({ route, navigation }) => {
  const { matchId, cupId } = route.params;
  const { data: cup, isLoading: loadingCup } = useCupDetailsQuery(cupId);
  const { data: match, isLoading: loadingMatch } =
    useMatchSnapshotQuery(matchId);

  const teamA = cup?.teams.find(t => t.id === match?.a);
  const teamB = cup?.teams.find(t => t.id === match?.b);
  const winner = cup?.teams.find(t => t.id === match?.state.winner);
  const mvp = match?.awards?.mvp;
  const hasSuperOver = (match?.state.innings?.length ?? 0) > 2;

  return (
    <View style={styles.root}>
      <Header
        title={cup?.name ?? 'Match Result'}
        subtitle={match?.stage.toUpperCase()}
        onBack={() => navigation.goBack()}
      />
      {(loadingCup && !cup) || (loadingMatch && !match) ? (
        <MatchResultSkeleton />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={styles.resultHeader}>
            <View style={styles.teamsRow}>
              <View style={styles.teamCol}>
                <TeamCrest
                  name={teamA?.name ?? 'A'}
                  size={48}
                  seed={teamA?.id}
                />
                <Text style={styles.teamName}>{teamA?.name ?? 'Team A'}</Text>
              </View>
              <StatusPill
                label={
                  winner
                    ? `${winner.name} won${hasSuperOver ? ' (SO)' : ''}`
                    : 'Completed'
                }
                tone="lime"
              />
              <View style={styles.teamCol}>
                <TeamCrest
                  name={teamB?.name ?? 'B'}
                  size={48}
                  seed={teamB?.id}
                />
                <Text style={styles.teamName}>{teamB?.name ?? 'Team B'}</Text>
              </View>
            </View>
            {match?.state.innings?.slice(0, 2).map((inn, i) => (
              <Text key={i} style={styles.lineScore}>
                {cup?.teams.find(t => t.id === inn.team)?.name}: {inn.runs}/
                {inn.wickets} ({formatOvers(inn.balls)} ov)
              </Text>
            ))}
          </Card>

          {mvp ? (
            <LinearGradient
              colors={[Colors.indigoDeep, Colors.indigo, Colors.indigoGrad4]}
              style={styles.mvpBanner}
            >
              <StatusPill label="Player of the Match" tone="lime" />
              <Text style={styles.mvpName}>
                {mvp.name ?? `Player #${mvp.id}`}
              </Text>
              <Text style={styles.mvpReason}>{mvp.reason}</Text>
            </LinearGradient>
          ) : null}

          <AwardCard
            title="Best Batter"
            icon={
              <Award size={scale(20)} color={Colors.indigo} strokeWidth={2.2} />
            }
            award={match?.awards?.batter}
          />
          <AwardCard
            title="Best Bowler"
            icon={
              <CircleDot
                size={scale(20)}
                color={Colors.indigo}
                strokeWidth={2.2}
              />
            }
            award={match?.awards?.bowler}
          />
          <AwardCard
            title="Best Fielder"
            icon={
              <Hand size={scale(20)} color={Colors.indigo} strokeWidth={2.2} />
            }
            award={match?.awards?.fielder}
          />

          {match?.state.innings?.length ? (
            <ScorecardView
              innings={match.state.innings}
              teams={cup?.teams ?? []}
              players={cup?.players ?? []}
              matchOvers={cup?.overs ?? 0}
              isLive={false}
            />
          ) : null}

          <PrimaryButton
            title="Watch Replay & Commentary ›"
            onPress={() =>
              navigation.navigate(routes.WATCH_LIVE, { matchId, cupId })
            }
            style={styles.cta}
          />
        </ScrollView>
      )}
    </View>
  );
};

export default MatchResultScreen;
