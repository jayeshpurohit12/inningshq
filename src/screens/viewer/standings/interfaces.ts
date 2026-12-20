import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';

export type Nav = NativeStackNavigationProp<AppStackParamList>;

export type Props = Partial<
  NativeStackScreenProps<AppStackParamList, 'Standings'>
>;

export type StandingsTabKey = 'standings' | 'fixtures' | 'results' | 'bracket';

export interface StandingsRoute {
  key: StandingsTabKey;
  title: string;
}
