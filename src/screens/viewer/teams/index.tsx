import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import Header from '../../../components/common/header';
import StatusPill from '../../../components/common/status-pill';
import TeamCrest from '../../../components/common/team-crest';
import { useCupDetailsQuery } from '../../../hooks/useTournamentQueries';
import { formatRoleLabel } from '../../../utils/cricket';

import styles from './styles';
import TeamsSkeleton from './skeleton/TeamsSkeleton';
import type { Props } from './interfaces';
import routes from '../../../routes';
export const TeamsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { cupId } = route.params;
  const { data: cup, isLoading } = useCupDetailsQuery(cupId);
  const teams = cup?.teams ?? [];
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const activeTeam = teams.find(t => t.id === selectedId) ?? teams[0] ?? null;
  const squad = useMemo(
    () => (cup?.players ?? []).filter(p => p.team === activeTeam?.id),
    [cup?.players, activeTeam?.id],
  );

  return (
    <View style={styles.root}>
      <Header
        title="Teams"
        subtitle={cup?.name}
        onBack={() => navigation.goBack()}
        showBrand={false}
      />

      {isLoading && !cup ? (
        <TeamsSkeleton />
      ) : (
        <>
          {/* Horizontal crest switcher matching Board 3 Screen 4 */}
          <View style={styles.switcherWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.switcherRow}
            >
              {teams.map(t => {
                const active = t.id === activeTeam?.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => setSelectedId(t.id)}
                    style={[styles.crestTab, active && styles.crestTabOn]}
                  >
                    <TeamCrest
                      name={t.name}
                      size={44}
                      seed={t.id}
                      imageUri={t.icon}
                    />
                    <Text
                      style={[styles.crestName, active && styles.crestNameOn]}
                      numberOfLines={1}
                    >
                      {t.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {activeTeam ? (
            <View style={styles.teamBanner}>
              <TeamCrest
                name={activeTeam.name}
                size={52}
                seed={activeTeam.id}
                imageUri={activeTeam.icon}
              />
              <View style={styles.bannerInfo}>
                <Text style={styles.bannerName}>{activeTeam.name}</Text>
                <Text style={styles.bannerSub}>
                  {cup?.name} • Squad ({squad.length})
                </Text>
              </View>
            </View>
          ) : null}

          <FlatList
            data={squad}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Pressable
                onPress={() =>
                  navigation.navigate(routes.PLAYER_PROFILE, {
                    cupId,
                    playerId: item.id,
                  })
                }
                style={styles.playerCard}
              >
                <TeamCrest name={item.name} size={40} seed={item.id} />
                <View style={styles.playerInfo}>
                  <Text style={styles.playerName}>{item.name}</Text>
                  <Text style={styles.playerRole}>
                    {formatRoleLabel(item.role)}
                  </Text>
                </View>
                {item.role !== 'player' ? (
                  <StatusPill
                    label={item.role === 'captain' ? 'Captain' : 'Vice-captain'}
                    tone={item.role === 'captain' ? 'lime' : 'indigo'}
                  />
                ) : (
                  <Text style={styles.arrow}>›</Text>
                )}
              </Pressable>
            )}
          />
        </>
      )}
    </View>
  );
};

export default TeamsScreen;
