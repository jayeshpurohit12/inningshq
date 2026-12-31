import type React from 'react';
import type { AwardEntry } from '../../../types/api';

export type AwardTone = 'amber' | 'indigo' | 'emerald' | 'lime';

export interface AwardCardProps {
  title: string;
  icon: React.ReactNode;
  award?: AwardEntry | null;
  highlight?: boolean;
  tone?: AwardTone;
  metricLabel?: string;
  metricSub?: string;
  avatarUri?: string | null;
  subtitle?: string;
  onPress?: (playerId: number) => void;
}
