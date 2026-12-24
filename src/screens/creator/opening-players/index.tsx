import React from 'react';
import { ScrollView, View } from 'react-native';
import Card from '../../../components/common/card';
import ErrorState from '../../../components/common/error-state';
import Header from '../../../components/common/header';
import PrimaryButton from '../../../components/common/primary-button';
import SelectModal from '../../../components/common/select-modal';
import PlayerPickerRow from '../../../components/creator/player-picker-row';

import { useOpeningPlayersScreen } from './hooks';
import OpeningPlayersSkeleton from './skeleton/OpeningPlayersSkeleton';
import styles from './styles';
import type { Props } from './interfaces';

export const OpeningPlayersScreen: React.FC<Props> = ({
  route,
  navigation,
}) => {
  const {
    batPlayers,
    bowlPlayers,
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
  } = useOpeningPlayersScreen({ route, navigation });

  return (
    <View style={styles.root}>
      <Header
        title="Opening Players"
        subtitle="Select opening batters and opening bowler"
        onBack={() => navigation.goBack()}
      />
      {isLoading ? (
        <OpeningPlayersSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load opening players"
          message={errorMessage}
          onRetry={handleRetry}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={styles.mb}>
            <PlayerPickerRow
              label="Striker (Opening Batter)"
              value={batPlayers.find(p => p.id === sId)?.name}
              avatarName={batPlayers.find(p => p.id === sId)?.name}
              onPress={() => setPicker('striker')}
            />
            <PlayerPickerRow
              label="Non-Striker (Opening Batter)"
              value={batPlayers.find(p => p.id === pId)?.name}
              avatarName={batPlayers.find(p => p.id === pId)?.name}
              onPress={() => setPicker('partner')}
            />
            <PlayerPickerRow
              label="Opening Bowler"
              value={bowlPlayers.find(p => p.id === bId)?.name}
              avatarName={bowlPlayers.find(p => p.id === bId)?.name}
              onPress={() => setPicker('bowler')}
            />
          </Card>

          <PrimaryButton
            title="Start Scoring"
            loading={saving}
            disabled={!sId || !pId || !bId || sId === pId}
            onPress={start}
          />
        </ScrollView>
      )}

      <SelectModal
        visible={picker === 'striker'}
        title="Select Striker"
        options={batOpts}
        selectedValue={sId}
        onSelect={setStriker}
        onClose={() => setPicker(null)}
      />
      <SelectModal
        visible={picker === 'partner'}
        title="Select Non-Striker"
        options={batOpts.filter(o => o.value !== sId)}
        selectedValue={pId}
        onSelect={setPartner}
        onClose={() => setPicker(null)}
      />
      <SelectModal
        visible={picker === 'bowler'}
        title="Select Opening Bowler"
        options={bowlOpts}
        selectedValue={bId}
        onSelect={setBowler}
        onClose={() => setPicker(null)}
      />
    </View>
  );
};

export default OpeningPlayersScreen;
