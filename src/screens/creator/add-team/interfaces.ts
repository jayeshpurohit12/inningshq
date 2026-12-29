import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { PlayerInput } from '../../../types/api';

export type Props = NativeStackScreenProps<AppStackParamList, 'AddTeam'>;

export type RosterEntry = PlayerInput & { id?: number; deleted?: boolean };

export interface RosterRowProps {
  player: RosterEntry;
  index: number;
  isLast: boolean;
  locked: boolean;
  editing: boolean;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
}
