import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LucideIcon } from 'lucide-react-native';
import type { AppStackParamList } from '../../../navigation/interfaces';

export type Nav = NativeStackNavigationProp<AppStackParamList>;

export type SectionKey = 'standings' | 'fixtures' | 'results' | 'bracket';

export interface QuickActionProps {
  label: string;
  Icon: LucideIcon;
  onPress: () => void;
  highlight?: boolean;
  disabled?: boolean;
}
