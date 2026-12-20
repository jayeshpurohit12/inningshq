import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LucideIcon } from 'lucide-react-native';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { CupStatus, PlayoffFormat } from '../../../types/api';

export type Nav = NativeStackNavigationProp<AppStackParamList>;

export interface CreatedCupItem {
  id: number;
  name: string;
  status: CupStatus;
  format: PlayoffFormat;
  logo: string | null;
}

export interface SettingsRowProps {
  label: string;
  value?: string;
  subtitle?: string;
  Icon: LucideIcon;
  tone?: 'default' | 'danger' | 'indigo';
  loading?: boolean;
  isLast?: boolean;
  onPress?: () => void;
}

export interface CupPreviewRowProps {
  cup: CreatedCupItem;
  isLast: boolean;
  onPress: (cupId: number) => void;
}
