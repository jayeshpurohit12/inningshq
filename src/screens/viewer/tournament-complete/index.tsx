import React from 'react';
import { ScrollView, Share, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Award, CircleDot, Hand, Trophy } from 'lucide-react-native';
import { scale } from '../../../constants/Layout';
import Header from '../../../components/common/header';
import PrimaryButton from '../../../components/common/primary-button';
import TeamCrest from '../../../components/common/team-crest';
import AwardCard from '../../../components/viewer/award-card';
import Colors from '../../../constants/Colors';
import { useCupDetailsQuery } from '../../../hooks/useTournamentQueries';
import styles from './styles';
import TournamentCompleteSkeleton from './skeleton/TournamentCompleteSkeleton';
import type { Props } from './interfaces';
export const TournamentCompleteScreen: React.FC<Props> = ({
  route,
  navigation,
}) => {
  const { cupId } = route.params;
  const { data: cup, isLoading } = useCupDetailsQuery(cupId);
  const champion = cup?.teams.find(t => t.id === cup.champion);

  const shareResults = async () => {
    if (!cup) return;
    await Share.share({
      message: `🏆 ${champion?.name ?? 'Champions'} won ${cup.name}!${
        cup.awards?.mvp
          ? `\nPlayer of the Tournament: ${cup.awards.mvp.name ?? ''} (${
              cup.awards.mvp.reason
            })`
          : ''
      }`,
    }).catch(() => {});
  };

  return (
    <View style={styles.root}>
      <Header
        title={cup?.name ?? 'Tournament'}
        subtitle="Tournament Complete"
        onBack={() => navigation.goBack()}
      />
      {isLoading && !cup ? (
        <TournamentCompleteSkeleton />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <LinearGradient
            colors={[Colors.indigoDeep, Colors.indigo, Colors.indigoGrad5]}
            style={styles.hero}
          >
            <Trophy size={scale(36)} color={Colors.lime} strokeWidth={2} />
            <TeamCrest
              name={champion?.name ?? 'CH'}
              size={64}
              seed={champion?.id}
            />
            <Text style={styles.champName}>
              {champion?.name ?? 'Champions'}
            </Text>
            <Text style={styles.champTag}>CHAMPIONS</Text>
          </LinearGradient>

          <AwardCard
            title="Player of the Tournament"
            icon={
              <Trophy
                size={scale(20)}
                color={Colors.indigo}
                strokeWidth={2.2}
              />
            }
            award={cup?.awards?.mvp}
            highlight
          />
          <AwardCard
            title="Best Batter"
            icon={
              <Award size={scale(20)} color={Colors.indigo} strokeWidth={2.2} />
            }
            award={cup?.awards?.batter}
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
            award={cup?.awards?.bowler}
          />
          <AwardCard
            title="Best Fielder"
            icon={
              <Hand size={scale(20)} color={Colors.indigo} strokeWidth={2.2} />
            }
            award={cup?.awards?.fielder}
          />

          <PrimaryButton
            title="Share Results"
            onPress={shareResults}
            style={styles.cta}
          />
        </ScrollView>
      )}
    </View>
  );
};

export default TournamentCompleteScreen;
