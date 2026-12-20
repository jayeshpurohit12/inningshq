import React, { useMemo } from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { Share2, Trophy } from 'lucide-react-native';
import ErrorState from '../../../components/common/error-state';
import GradientSurface from '../../../components/common/gradient-surface';
import PrimaryButton from '../../../components/common/primary-button';
import ScreenTopBar from '../../../components/common/screen-top-bar';
import TeamCrest from '../../../components/common/team-crest';
import AwardsList from '../../../components/viewer/awards-list';
import MvpCard from '../../../components/viewer/mvp-card';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';

import { useTournamentCompleteScreen } from './hooks';
import TournamentCompleteSkeleton from './skeleton/TournamentCompleteSkeleton';
import styles from './styles';
import type { Props } from './interfaces';

const HERO_COLORS = [Colors.indigoDeep, Colors.indigo, Colors.indigoGrad5];

export const TournamentCompleteScreen: React.FC<Props> = ({
  route,
  navigation,
}) => {
  const {
    cup,
    champion,
    playerTeamMap,
    mvp,
    mvpTeam,
    isLoading,
    isError,
    errorMessage,
    isRefetching,
    handleRefresh,
    handleOpenPlayer,
    handleShare,
  } = useTournamentCompleteScreen({ route, navigation });

  const rightAction = useMemo(
    () =>
      cup
        ? {
            icon: (
              <Share2
                size={scale(16)}
                color={Colors.indigo}
                strokeWidth={2.2}
              />
            ),
            accessibilityLabel: 'Share tournament results',
            onPress: handleShare,
          }
        : undefined,
    [cup, handleShare],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <ScreenTopBar
        eyebrow="Tournament Complete"
        title={cup?.name ?? 'Tournament'}
        onBack={() => navigation.goBack()}
        rightAction={rightAction}
      />

      {isLoading ? (
        <TournamentCompleteSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load tournament results"
          message={errorMessage}
          onRetry={handleRefresh}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={Colors.indigo}
            />
          }
        >
          <GradientSurface
            colors={HERO_COLORS}
            style={styles.heroOuter}
            contentStyle={styles.heroInner}
          >
            <Trophy size={scale(34)} color={Colors.lime} strokeWidth={2.2} />
            <View style={styles.crestRing}>
              <TeamCrest
                name={champion?.name ?? 'CH'}
                size={scale(64)}
                seed={champion?.id}
                imageUri={champion?.icon}
              />
            </View>
            <Text style={styles.champName}>
              {champion?.name ?? 'Champions'}
            </Text>
            <Text style={styles.champTag}>CHAMPIONS</Text>
          </GradientSurface>

          <MvpCard
            badge="Player of the Tournament"
            award={mvp}
            teamName={mvpTeam?.name}
            onPress={handleOpenPlayer}
          />

          <AwardsList
            title="Tournament Awards"
            awards={cup?.awards}
            playerTeamMap={playerTeamMap}
            onOpenPlayer={handleOpenPlayer}
          />

          <PrimaryButton
            title="Share Results"
            variant="lime"
            onPress={handleShare}
            style={styles.cta}
          />
        </ScrollView>
      )}
    </View>
  );
};

export default TournamentCompleteScreen;
