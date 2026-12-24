import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Info, Zap } from 'lucide-react-native';
import Card from '../../../components/common/card';
import ErrorState from '../../../components/common/error-state';
import Header from '../../../components/common/header';
import PrimaryButton from '../../../components/common/primary-button';
import SelectModal from '../../../components/common/select-modal';
import StatusPill from '../../../components/common/status-pill';
import TeamCrest from '../../../components/common/team-crest';
import PlayerPickerRow from '../../../components/creator/player-picker-row';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';

import { useSuperOverScreen } from './hooks';
import SuperOverSkeleton from './skeleton/SuperOverSkeleton';
import styles from './styles';
import type { Props } from './interfaces';

export const SuperOverScreen: React.FC<Props> = ({ route, navigation }) => {
  const {
    cup,
    prevFirst,
    prevSecond,
    teamA,
    teamB,
    batPlayers,
    bowlPlayers,
    maxWickets,
    sId,
    pId,
    bId,
    setStriker,
    setPartner,
    setBowler,
    batOpts,
    bowlOpts,
    picker,
    setPicker,
    saving,
    isLoading,
    isError,
    errorMessage,
    start,
    handleRetry,
  } = useSuperOverScreen({ route, navigation });

  return (
    <View style={styles.root}>
      <Header
        title="Super Over"
        subtitle={cup?.name}
        onBack={() => navigation.goBack()}
      />
      {isLoading ? (
        <SuperOverSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load Super Over"
          message={errorMessage}
          onRetry={handleRetry}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={styles.tiedCard}>
            <View style={styles.scoreRow}>
              <View style={styles.teamCol}>
                <TeamCrest
                  name={teamA?.name ?? 'A'}
                  size={scale(48)}
                  seed={teamA?.id}
                  imageUri={teamA?.icon}
                />
                <Text style={styles.teamName}>{teamA?.name ?? 'Team A'}</Text>
              </View>
              <View style={styles.midCol}>
                <Text style={styles.tiedScore}>
                  {prevFirst?.runs ?? 0} – {prevSecond?.runs ?? 0}
                </Text>
                <StatusPill label="Match Tied" tone="muted" />
              </View>
              <View style={styles.teamCol}>
                <TeamCrest
                  name={teamB?.name ?? 'B'}
                  size={scale(48)}
                  seed={teamB?.id}
                  imageUri={teamB?.icon}
                />
                <Text style={styles.teamName}>{teamB?.name ?? 'Team B'}</Text>
              </View>
            </View>
            <View style={styles.superTitleRow}>
              <Zap size={scale(18)} color={Colors.indigo} strokeWidth={2.5} />
              <Text style={styles.superTitle}>Super Over</Text>
            </View>
            <Text style={styles.superSub}>
              Set up the Super Over to decide the winner.
            </Text>
          </Card>

          <Card style={styles.mb}>
            <PlayerPickerRow
              label="Opening Batter 1 (Striker)"
              value={batPlayers.find(p => p.id === sId)?.name}
              avatarName={batPlayers.find(p => p.id === sId)?.name}
              onPress={() => setPicker('striker')}
            />
            <PlayerPickerRow
              label="Opening Batter 2 (Non-striker)"
              value={batPlayers.find(p => p.id === pId)?.name}
              avatarName={batPlayers.find(p => p.id === pId)?.name}
              onPress={() => setPicker('partner')}
            />
            <PlayerPickerRow
              label="Bowler"
              value={bowlPlayers.find(p => p.id === bId)?.name}
              avatarName={bowlPlayers.find(p => p.id === bId)?.name}
              onPress={() => setPicker('bowler')}
            />
            <View style={styles.ruleNote}>
              <Info
                size={scale(15)}
                color={Colors.textSecondary}
                strokeWidth={2.2}
              />
              <Text style={styles.ruleText}>
                Super Over: 6 balls or {maxWickets}{' '}
                {maxWickets === 1 ? 'wicket' : 'wickets'} (whichever comes
                first)
              </Text>
            </View>
          </Card>

          <PrimaryButton
            title="Start Super Over"
            loading={saving}
            disabled={!sId || !pId || !bId || sId === pId}
            onPress={start}
          />
        </ScrollView>
      )}

      <SelectModal
        visible={picker === 'striker'}
        title="Opening Batter 1"
        options={batOpts}
        selectedValue={sId}
        onSelect={setStriker}
        onClose={() => setPicker(null)}
      />
      <SelectModal
        visible={picker === 'partner'}
        title="Opening Batter 2"
        options={batOpts.filter(o => o.value !== sId)}
        selectedValue={pId}
        onSelect={setPartner}
        onClose={() => setPicker(null)}
      />
      <SelectModal
        visible={picker === 'bowler'}
        title="Select Bowler"
        options={bowlOpts}
        selectedValue={bId}
        onSelect={setBowler}
        onClose={() => setPicker(null)}
      />
    </View>
  );
};

export default SuperOverScreen;
