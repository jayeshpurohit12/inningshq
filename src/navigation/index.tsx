import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import routes from '../routes';
import { useAuth, useAuthActions } from '../context/AuthContext';
import { useGlobalLiveFeed } from '../hooks/useGlobalLiveFeed';
import { useMeQuery } from '../hooks/useTournamentQueries';
import AuthNavigation from './AuthNavigation';
import CreatorNavigation from './CreatorNavigation';
import ViewerNavigation from './ViewerNavigation';
import type { AppStackParamList } from './interfaces';

import CreateTournamentScreen from '../screens/creator/create-tournament';
import AddTeamScreen from '../screens/creator/add-team';
import PlayoffFormatScreen from '../screens/creator/playoff-format';
import ScheduleMatchScreen from '../screens/creator/schedule-match';
import TossScreen from '../screens/creator/toss';
import OpeningPlayersScreen from '../screens/creator/opening-players';
import LiveScoringScreen from '../screens/creator/live-scoring';
import { GoLiveScreen } from '../features/liveStream';

import WatchLiveScreen from '../screens/viewer/watch-live';
import TeamsScreen from '../screens/viewer/teams';
import StandingsScreen from '../screens/viewer/standings';
import SuperOverScreen from '../screens/viewer/super-over';
import MatchResultScreen from '../screens/viewer/match-result';
import TournamentCompleteScreen from '../screens/viewer/tournament-complete';
import PlayerProfileScreen from '../screens/viewer/player-profile';

const Stack = createNativeStackNavigator<AppStackParamList>();

const RoleSync: React.FC = () => {
  const { syncRoles } = useAuthActions();
  const { data: me } = useMeQuery();
  useGlobalLiveFeed(true);
  useEffect(() => {
    if (me?.roles) {
      syncRoles(me.roles);
    }
  }, [me?.roles, syncRoles]);
  return null;
};

export const RootNavigation: React.FC = () => {
  const { isAuthenticated, mode, canUseCreator } = useAuth();
  const showCreator = mode === 'creator' && canUseCreator;

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigation />
      ) : (
        <>
          <RoleSync />
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen
              name={routes.TABS}
              component={showCreator ? CreatorNavigation : ViewerNavigation}
            />
            <Stack.Screen
              name={routes.CREATE_TOURNAMENT}
              component={CreateTournamentScreen}
            />
            <Stack.Screen name={routes.ADD_TEAM} component={AddTeamScreen} />
            <Stack.Screen
              name={routes.PLAYOFF_FORMAT}
              component={PlayoffFormatScreen}
            />
            <Stack.Screen
              name={routes.SCHEDULE_MATCH}
              component={ScheduleMatchScreen}
            />
            <Stack.Screen name={routes.TOSS} component={TossScreen} />
            <Stack.Screen
              name={routes.OPENING_PLAYERS}
              component={OpeningPlayersScreen}
            />
            <Stack.Screen
              name={routes.LIVE_SCORING}
              component={LiveScoringScreen}
            />
            <Stack.Screen
              name={routes.GO_LIVE}
              component={GoLiveScreen}
              options={{
                orientation: 'landscape',
                gestureEnabled: false,
                animation: 'fade',
                statusBarHidden: true,
                autoHideHomeIndicator: true,
              }}
            />
            <Stack.Screen
              name={routes.WATCH_LIVE}
              component={WatchLiveScreen}
            />
            <Stack.Screen name={routes.TEAMS} component={TeamsScreen} />
            <Stack.Screen name={routes.STANDINGS} component={StandingsScreen} />
            <Stack.Screen
              name={routes.SUPER_OVER}
              component={SuperOverScreen}
            />
            <Stack.Screen
              name={routes.MATCH_RESULT}
              component={MatchResultScreen}
            />
            <Stack.Screen
              name={routes.TOURNAMENT_COMPLETE}
              component={TournamentCompleteScreen}
            />
            <Stack.Screen
              name={routes.PLAYER_PROFILE}
              component={PlayerProfileScreen}
            />
          </Stack.Navigator>
        </>
      )}
    </NavigationContainer>
  );
};

export default RootNavigation;
