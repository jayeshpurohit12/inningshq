import type { InningsState, Player, Team } from '../../../types/api';

export interface ScorecardViewProps {
  innings: InningsState[];
  teams: Team[];
  players: Player[];
  matchOvers: number;
  isLive?: boolean;
  /** Default innings tab index; defaults to the latest innings. */
  defaultInningsIndex?: number;
}
