import type { AwardsSummary, Team } from '../../../types/api';

export interface AwardsListProps {
  title?: string;
  awards: AwardsSummary | null | undefined;
  playerTeamMap: ReadonlyMap<number, Team>;
  playerAvatarMap?: ReadonlyMap<number, string>;
  onOpenPlayer?: (playerId: number) => void;
}
