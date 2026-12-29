import React from 'react';
import { Calendar, Home, Trophy, User } from 'lucide-react-native';
import routes from '../routes';
import ProfileScreen from '../screens/common/profile';
import HomeScreen from '../screens/viewer/home';
import MatchesScreen from '../screens/viewer/matches';
import StandingsScreen from '../screens/viewer/standings';
import PlatformTabs, { type PlatformTabConfig } from './platform-tabs';

const VIEWER_TABS: readonly PlatformTabConfig[] = [
  {
    name: routes.VIEWER_HOME,
    component: HomeScreen,
    label: 'Home',
    ios: { symbol: 'house', activeSymbol: 'house.fill' },
    android: { Icon: Home },
  },
  {
    name: routes.VIEWER_MATCHES,
    component: MatchesScreen,
    label: 'Matches',
    ios: { symbol: 'calendar', activeSymbol: 'calendar' },
    android: { Icon: Calendar },
  },
  {
    name: routes.VIEWER_STANDINGS,
    component: StandingsScreen,
    label: 'Standings',
    ios: { symbol: 'trophy', activeSymbol: 'trophy.fill' },
    android: { Icon: Trophy },
  },
  {
    name: routes.VIEWER_PROFILE,
    component: ProfileScreen,
    label: 'Profile',
    ios: { symbol: 'person.circle', activeSymbol: 'person.circle.fill' },
    android: { Icon: User },
  },
];

export const ViewerNavigation: React.FC = () => (
  <PlatformTabs tabs={VIEWER_TABS} />
);

export default ViewerNavigation;
