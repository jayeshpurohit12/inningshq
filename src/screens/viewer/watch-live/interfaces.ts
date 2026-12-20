import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { RecentDelivery } from '../../../types/api';

export type Props = NativeStackScreenProps<AppStackParamList, 'WatchLive'>;

export type WatchTabKey = 'live' | 'scorecard' | 'commentary';

export interface WatchRoute {
  key: WatchTabKey;
  title: string;
}

export interface CommentaryRowProps {
  delivery: RecentDelivery;
  playerMap: Map<number, string>;
  isLast: boolean;
}
