import type { ViewStyle } from 'react-native';

export type Tone = 'lime' | 'live' | 'indigo' | 'muted' | 'success' | 'warning';

export interface StatusPillProps {
  label: string;
  tone?: Tone;
  style?: ViewStyle;
}
