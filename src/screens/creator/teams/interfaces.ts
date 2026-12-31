import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { Player, Team } from '../../../types/api';

export type Nav = NativeStackNavigationProp<AppStackParamList>;

export interface TeamCardProps {
  team: Team;
  players: Player[];
  expanded: boolean;
  locked: boolean;
  isFinished: boolean;
  deleting: boolean;
  onToggleExpand: (teamId: number) => void;
  onViewPlayer: (playerId: number) => void;
  onEditTeam: (teamId: number) => void;
  onViewFullSquad: () => void;
  onDelete: (team: Team) => void;
}
