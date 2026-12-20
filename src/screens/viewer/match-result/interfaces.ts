import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';

export type Props = NativeStackScreenProps<AppStackParamList, 'MatchResult'>;

export type ResultTabKey = 'summary' | 'scorecard';

export interface ResultRoute {
  key: ResultTabKey;
  title: string;
}
