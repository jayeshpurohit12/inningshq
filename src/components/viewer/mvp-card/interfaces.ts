import type { AwardEntry } from '../../../types/api';

export interface MvpCardProps {
  badge: string;
  award: AwardEntry | null | undefined;
  teamName?: string;
  onPress?: (playerId: number) => void;
}
