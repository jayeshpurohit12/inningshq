import type { StandingRow, Team } from '../../../types/api';

export interface PointsTableProps {
  rows: StandingRow[];
  teamMap: Map<number, Team>;
  myTeamIds?: Set<number>;
  metaLabel?: string;
  emptyTitle?: string;
  emptySubtitle?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}

export interface PointsTableRowProps {
  rank: number;
  row: StandingRow;
  icon?: string;
  isMyTeam: boolean;
  isLast: boolean;
}
