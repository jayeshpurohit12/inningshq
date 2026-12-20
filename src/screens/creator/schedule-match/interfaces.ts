import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { Team } from '../../../types/api';

export type Props = NativeStackScreenProps<AppStackParamList, 'ScheduleMatch'>;

export interface MatchupHeroProps {
  teamA?: Team;
  teamB?: Team;
  cupName?: string;
  onPickA: () => void;
  onPickB: () => void;
  onSwap: () => void;
  canSwap: boolean;
}
