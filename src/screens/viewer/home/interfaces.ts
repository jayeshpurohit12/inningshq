import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LucideIcon } from 'lucide-react-native';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { MatchListItem } from '../../../types/api';

export type Nav = NativeStackNavigationProp<AppStackParamList>;

export interface LiveMatchCardProps {
  match: MatchListItem;
  onPress: (match: MatchListItem) => void;
}

export interface UpcomingCardProps {
  match: MatchListItem;
  isLast: boolean;
  onPress: (match: MatchListItem) => void;
}

export interface QuickTileProps {
  label: string;
  subtitle: string;
  Icon: LucideIcon;
  onPress: () => void;
}
