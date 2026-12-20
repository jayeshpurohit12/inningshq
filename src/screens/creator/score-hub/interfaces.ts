import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Route } from 'react-native-tab-view';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { MatchListItem } from '../../../types/api';

export type Nav = NativeStackNavigationProp<AppStackParamList>;

export type ScoreTabKey = 'live' | 'upcoming' | 'finished';

export interface ScoreRoute extends Route {
  key: ScoreTabKey;
  title: string;
}

export interface ScoreMatchCardProps {
  match: MatchListItem;
  deleting: boolean;
  onStart: (match: MatchListItem) => void;
  onResume: (match: MatchListItem) => void;
  onResults: (match: MatchListItem) => void;
  onDelete: (match: MatchListItem) => void;
}
