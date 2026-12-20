import type React from 'react';
import type { AwardEntry } from '../../../types/api';

export interface AwardCardProps {
  title: string;
  icon: React.ReactNode;
  award?: AwardEntry | null;
  highlight?: boolean;
  subtitle?: string;
  onPress?: (playerId: number) => void;
}
