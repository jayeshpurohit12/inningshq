import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { MatchListItem } from '../../../types/api';

export type Nav = NativeStackNavigationProp<AppStackParamList>;

export type MatchTabKey = 'live' | 'upcoming' | 'finished';

export interface MatchRoute {
  key: MatchTabKey;
  title: string;
}

export interface CupFilterOption {
  id: number;
  name: string;
}

export interface ViewerMatchCardProps {
  match: MatchListItem;
  isMyTeam: boolean;
  onPress: (match: MatchListItem) => void;
}
