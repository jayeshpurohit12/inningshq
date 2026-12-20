import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { CreatorMatchesApi } from '../../../apis/creator/matches';
import Card from '../../../components/common/card';
import Header from '../../../components/common/header';
import PrimaryButton from '../../../components/common/primary-button';
import SelectModal, {
  type SelectOption,
} from '../../../components/common/select-modal';
import PlayerPickerRow from '../../../components/creator/player-picker-row';
import {
  QueryKeys,
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import { formatRoleLabel } from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';

import styles from './styles';
import type { Props } from './interfaces';
import routes from '../../../routes';
export const OpeningPlayersScreen: React.FC<Props> = ({
  route,
  navigation,
}) => {
  const { matchId, cupId } = route.params;
  const queryClient = useQueryClient();
  const { data: cup } = useCupDetailsQuery(cupId);
  const { data: match } = useMatchSnapshotQuery(matchId);

  const activeInnings = match?.state.innings?.at(-1);
  const batPlayers = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === activeInnings?.team),
    [cup?.players, activeInnings?.team],
  );
  const bowlPlayers = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === activeInnings?.field),
    [cup?.players, activeInnings?.field],
  );

  const [striker, setStriker] = useState<number | null>(null);
  const [partner, setPartner] = useState<number | null>(null);
  const [bowler, setBowler] = useState<number | null>(null);
  const [picker, setPicker] = useState<null | 'striker' | 'partner' | 'bowler'>(
    null,
  );
  const [saving, setSaving] = useState(false);

  const sId = striker ?? batPlayers[0]?.id ?? null;
  const pId = partner ?? batPlayers.find(p => p.id !== sId)?.id ?? null;
  const bId = bowler ?? bowlPlayers[0]?.id ?? null;

  const batOpts = useMemo<SelectOption<number>[]>(
    () =>
      batPlayers.map(p => ({
        label: p.name,
        subtitle: formatRoleLabel(p.role),
        value: p.id,
      })),
    [batPlayers],
  );
  const bowlOpts = useMemo<SelectOption<number>[]>(
    () =>
      bowlPlayers.map(p => ({
        label: p.name,
        subtitle: formatRoleLabel(p.role),
        value: p.id,
      })),
    [bowlPlayers],
  );

  const start = async () => {
    if (!match || !sId || !pId || !bId || sId === pId) {
      Alert.alert(
        'Invalid selection',
        'Choose two distinct batters and an opening bowler.',
      );
      return;
    }
    setSaving(true);
    try {
      const updated = await CreatorMatchesApi.recordEvent(
        matchId,
        match.revision,
        { type: 'open', striker: sId, partner: pId, bowler: bId },
      );
      queryClient.setQueryData(QueryKeys.match(matchId), updated);
      navigation.replace(routes.LIVE_SCORING, { matchId, cupId });
    } catch (err) {
      Alert.alert('Could not open innings', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <Header
        title="Opening Players"
        subtitle="Select opening batters and opening bowler"
        onBack={() => navigation.goBack()}
      />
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
          title="Start Scoring →"
          loading={saving}
          disabled={!sId || !pId || !bId}
          onPress={start}
        />
      </ScrollView>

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
