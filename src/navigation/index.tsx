import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  NavigationContainer,
  type NavigationState,
} from '@react-navigation/native';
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
import OtaForceUpdate from '../components/common/ota-force-update';
import UpdateAppModal from '../components/common/update-app-modal';
import {
  isAppUpdateAvailable,
  isForceOtaUpdate,
  type OtaUpdateInfo,
} from '../utils/app-updates';

const getActiveRouteName = (state?: NavigationState): string | undefined => {
  if (!state) return undefined;
  const route = state.routes[state.index];
  if (route?.state) {
    return getActiveRouteName(route.state as NavigationState);
  }
  return route?.name;
};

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

  const [checkUpdate, setCheckUpdate] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<OtaUpdateInfo | null>(null);
  const [isLiveBroadcasting, setIsLiveBroadcasting] = useState(false);
  const checkingUpdateRef = useRef(false);
  const activeUpdateIdRef = useRef<string | null>(null);
  const dismissedBundleIdRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    activeUpdateIdRef.current = updateInfo?.id ?? null;
  }, [updateInfo]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isOtaForceUpdateActive = isForceOtaUpdate(updateInfo);

  const runUpdateCheck = useCallback(async () => {
    if (checkingUpdateRef.current || activeUpdateIdRef.current !== null) {
      return;
    }
    checkingUpdateRef.current = true;
    try {
      const next = await isAppUpdateAvailable();
      if (!isMountedRef.current || !next) {
        return;
      }
      if (
        !isForceOtaUpdate(next) &&
        dismissedBundleIdRef.current &&
        dismissedBundleIdRef.current === next.id
      ) {
        return;
      }
      setUpdateInfo(next);
      setCheckUpdate(true);
    } finally {
      checkingUpdateRef.current = false;
    }
  }, []);

  useEffect(() => {
    runUpdateCheck();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        runUpdateCheck();
      }
    });
    return () => sub.remove();
  }, [runUpdateCheck]);

  const handleNavStateChange = useCallback((state?: NavigationState) => {
    const isOnGoLive = getActiveRouteName(state) === routes.GO_LIVE;
    setIsLiveBroadcasting(prev => (prev === isOnGoLive ? prev : isOnGoLive));
  }, []);

  const onCloseUpdateModal = useCallback(() => {
    if (activeUpdateIdRef.current) {
      dismissedBundleIdRef.current = activeUpdateIdRef.current;
    }
    setCheckUpdate(false);
    setUpdateInfo(null);
  }, []);

  return (
    <>
      <NavigationContainer onStateChange={handleNavStateChange}>
        {!isAuthenticated ? (
          <AuthNavigation />
        ) : (
          <>
            <RoleSync />
            <Stack.Navigator
              screenOptions={{ headerShown: false, statusBarStyle: 'dark' }}
            >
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
                options={{ statusBarStyle: 'light' }}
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
                options={{ statusBarStyle: 'light' }}
              />
              <Stack.Screen name={routes.TEAMS} component={TeamsScreen} />
              <Stack.Screen
                name={routes.STANDINGS}
                component={StandingsScreen}
              />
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
                options={{ statusBarStyle: 'light' }}
              />
              <Stack.Screen
                name={routes.PLAYER_PROFILE}
                component={PlayerProfileScreen}
              />
            </Stack.Navigator>
          </>
        )}
      </NavigationContainer>

      <UpdateAppModal
        visible={checkUpdate && !isOtaForceUpdateActive && !isLiveBroadcasting}
        onClose={onCloseUpdateModal}
        updateInfo={updateInfo}
      />

      {isOtaForceUpdateActive && !isLiveBroadcasting ? (
        <OtaForceUpdate updateInfo={updateInfo} />
      ) : null}
    </>
  );
};

export default RootNavigation;
