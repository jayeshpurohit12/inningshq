import type { ExtraType, Player, WicketType } from '../../../types/api';

export interface WicketConfirmPayload {
  wicket: WicketType;
  out: number;
  fielder?: number;
  incomingBatter?: number;
  nextBowler?: number;
  runs: number;
  extra?: Exclude<ExtraType, 'penalty'>;
  offBat?: boolean;
}

export interface BowlerEligibility {
  id: number;
  name: string;
  oversLabel: string;
  quotaExhausted: boolean;
  isPrevious: boolean;
}

export interface WicketSheetProps {
  visible: boolean;
  isFreeHit: boolean;
  currentBalls: number;
  totalBalls: number;
  currentWickets: number;
  maxWickets: number;
  currentRuns: number;
  target: number;
  striker: Player | null;
  partner: Player | null;
  currentBowler: Player | null;
  availableBatters: Player[];
  retiredBatterIds?: ReadonlySet<number>;
  requireIncoming?: boolean;
  fieldingTeam: Player[];
  eligibleBowlers: BowlerEligibility[];
  loading?: boolean;
  onClose: () => void;
  onConfirm: (payload: WicketConfirmPayload) => void;
}
