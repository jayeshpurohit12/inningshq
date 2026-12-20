import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { LucideIcon } from 'lucide-react-native';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { PlayoffFormat } from '../../../types/api';

export type Props = NativeStackScreenProps<AppStackParamList, 'PlayoffFormat'>;

export interface FormatOption {
  format: PlayoffFormat;
  title: string;
  tag: string;
  summary: string;
  minTeams: number;
  Icon: LucideIcon;
}

export interface FormatTileProps {
  option: FormatOption;
  active: boolean;
  disabled: boolean;
  onSelect: (format: PlayoffFormat) => void;
}
