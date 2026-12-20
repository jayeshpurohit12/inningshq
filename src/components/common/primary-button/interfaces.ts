import type { ViewStyle } from 'react-native';

export type Variant = 'lime' | 'indigo' | 'outline' | 'danger';

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}
