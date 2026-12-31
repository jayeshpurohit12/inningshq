import type { AwardEntry, Team } from '../../../types/api';

export interface MvpCardProps {
  badge: string;
  award: AwardEntry | null | undefined;
  teamName?: string;
  team?: Team | null;
  avatarUri?: string | null;
  onPress?: (playerId: number) => void;
}
