import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { MatchStage, Team } from '../../../types/api';

export type Props = NativeStackScreenProps<AppStackParamList, 'Toss'>;

export type TossChoice = 'bat' | 'bowl';

export interface StepProgressProps {
  tossDone: boolean;
}

export interface MatchupHeroProps {
  matchId?: number;
  stage?: MatchStage;
  overs?: number;
  ballType?: 'tennis' | 'leather';
  venue?: string;
  scheduleLabel?: string;
  teamA?: Team;
  teamB?: Team;
  teamACaptain?: string;
  teamBCaptain?: string;
  teamACount: number;
  teamBCount: number;
  requiredSize: number;
  cupLoaded: boolean;
}

export interface TossTeamCardProps {
  team?: Team;
  captain?: string;
  squadCount: number;
  selected: boolean;
  locked: boolean;
  fallbackLabel: string;
  seed: number;
  onPress: () => void;
}
