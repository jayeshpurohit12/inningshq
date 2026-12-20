import type React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface GradientSurfaceProps {
  colors: string[];
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}
