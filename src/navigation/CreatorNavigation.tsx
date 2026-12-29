import React from 'react';
import { CircleDot, Home, Trophy, User, Users } from 'lucide-react-native';
import routes from '../routes';
import ProfileScreen from '../screens/common/profile';
import DashboardScreen from '../screens/creator/dashboard';
import CreatorScoreHubScreen from '../screens/creator/score-hub';
import CreatorTeamsScreen from '../screens/creator/teams';
import CreatorTournamentScreen from '../screens/creator/tournament';
import PlatformTabs, { type PlatformTabConfig } from './platform-tabs';

const CREATOR_TABS: readonly PlatformTabConfig[] = [
  {
    name: routes.CREATOR_DASHBOARD,
    component: DashboardScreen,
    label: 'Home',
    ios: { symbol: 'house', activeSymbol: 'house.fill' },
    android: { Icon: Home },
  },
  {
    name: routes.CREATOR_TEAMS,
    component: CreatorTeamsScreen,
    label: 'Teams',
    ios: { symbol: 'person.2', activeSymbol: 'person.2.fill' },
    android: { Icon: Users },
  },
  {
    name: routes.CREATOR_SCORE_HUB,
    component: CreatorScoreHubScreen,
    label: 'Score',
    ios: { symbol: 'play.circle', activeSymbol: 'play.circle.fill' },
    android: { Icon: CircleDot },
  },
  {
    name: routes.CREATOR_TOURNAMENT,
    component: CreatorTournamentScreen,
    label: 'Tournament',
    ios: { symbol: 'trophy', activeSymbol: 'trophy.fill' },
    android: { Icon: Trophy },
  },
  {
    name: routes.CREATOR_PROFILE,
    component: ProfileScreen,
    label: 'Profile',
    ios: { symbol: 'person.circle', activeSymbol: 'person.circle.fill' },
    android: { Icon: User },
  },
];

export const CreatorNavigation: React.FC = () => (
  <PlatformTabs tabs={CREATOR_TABS} />
);

export default CreatorNavigation;
