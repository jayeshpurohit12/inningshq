import type { StyleProp, TextStyle } from 'react-native';

export interface LiveDurationTextProps {
  active: boolean;
  paused?: boolean;
  prefix?: string;
  style?: StyleProp<TextStyle>;
}
