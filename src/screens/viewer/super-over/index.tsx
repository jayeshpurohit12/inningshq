import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { CreatorMatchesApi } from '../../../apis/creator/matches';
import Card from '../../../components/common/card';
import Header from '../../../components/common/header';
import PrimaryButton from '../../../components/common/primary-button';
import SelectModal, {
  type SelectOption,
} from '../../../components/common/select-modal';
import StatusPill from '../../../components/common/status-pill';
import TeamCrest from '../../../components/common/team-crest';
import PlayerPickerRow from '../../../components/creator/player-picker-row';
import {
  QueryKeys,
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import { getErrorMessage } from '../../../utils/error';

import styles from './styles';
import type { Props } from './interfaces';
import routes from '../../../routes';
export const SuperOverScreen: React.FC<Props> = ({ route, navigation }) => {
  const { matchId, cupId } = route.params;
  const queryClient = useQueryClient();
  const { data: cup } = useCupDetailsQuery(cupId);
  const { data: match } = useMatchSnapshotQuery(matchId);

  const innings = match?.state.innings?.at(-1);
  const prevFirst = match?.state.innings?.[0];
  const prevSecond = match?.state.innings?.[1];
  const teamA = cup?.teams.find(t => t.id === innings?.team);
  const teamB = cup?.teams.find(t => t.id === innings?.field);

  const batPlayers = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === innings?.team),
    [cup?.players, innings?.team],
  );
  const bowlPlayers = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === innings?.field),
    [cup?.players, innings?.field],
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
    () => batPlayers.map(p => ({ label: p.name, value: p.id })),
    [batPlayers],
  );
  const bowlOpts = useMemo<SelectOption<number>[]>(
    () => bowlPlayers.map(p => ({ label: p.name, value: p.id })),
    [bowlPlayers],
  );

  const start = async () => {
    if (!match || !sId || !pId || !bId || sId === pId) return;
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
      Alert.alert('Super Over error', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <Header
        title="Super Over"
        subtitle={cup?.name}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.tiedCard}>
          <View style={styles.scoreRow}>
            <View style={styles.teamCol}>
              <TeamCrest name={teamA?.name ?? 'A'} size={48} seed={teamA?.id} />
              <Text style={styles.teamName}>{teamA?.name ?? 'Team A'}</Text>
            </View>
            <View style={styles.midCol}>
              <Text style={styles.tiedScore}>
                {prevFirst?.runs ?? 0} – {prevSecond?.runs ?? 0}
              </Text>
              <StatusPill label="Match Tied" tone="muted" />
            </View>
            <View style={styles.teamCol}>
              <TeamCrest name={teamB?.name ?? 'B'} size={48} seed={teamB?.id} />
              <Text style={styles.teamName}>{teamB?.name ?? 'Team B'}</Text>
            </View>
          </View>
          <Text style={styles.superTitle}>⚡ Super Over</Text>
          <Text style={styles.superSub}>
            Set up the Super Over to decide the winner.
          </Text>
        </Card>

        <Card style={styles.mb}>
          <PlayerPickerRow
            label="Opening Batter 1 (Striker)"
            value={batPlayers.find(p => p.id === sId)?.name}
            onPress={() => setPicker('striker')}
          />
          <PlayerPickerRow
            label="Opening Batter 2 (Non-striker)"
            value={batPlayers.find(p => p.id === pId)?.name}
            onPress={() => setPicker('partner')}
          />
          <PlayerPickerRow
            label="Bowler"
            value={bowlPlayers.find(p => p.id === bId)?.name}
            onPress={() => setPicker('bowler')}
          />
          <View style={styles.ruleNote}>
            <Text style={styles.ruleText}>
              ℹ️ Super Over: 6 balls or 2 wickets (whichever comes first)
            </Text>
          </View>
        </Card>

        <PrimaryButton
          title="Start Super Over"
          loading={saving}
          onPress={start}
        />
      </ScrollView>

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
