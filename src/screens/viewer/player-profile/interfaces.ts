import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { PlayerRecentMatch } from '../../../types/api';

export type Props = NativeStackScreenProps<AppStackParamList, 'PlayerProfile'>;

export interface StatCellProps {
  label: string;
  value: string | number;
  highlight?: boolean;
  subtle?: boolean;
}

export interface RecentMatchCardProps {
  match: PlayerRecentMatch;
  isLast: boolean;
  onPress: (matchId: number) => void;
}
