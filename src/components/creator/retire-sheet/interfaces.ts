import type { Player, RetireKind } from '../../../types/api';

export interface RetireConfirmPayload {
  batter: number;
  kind: RetireKind;
  incomingBatter?: number;
}

export interface RetireSheetProps {
  visible: boolean;
  striker: Player | null;
  partner: Player | null;
  currentWickets: number;
  maxWickets: number;
  unusedBatters: Player[];
  retiredHurtBatters: Player[];
  onClose: () => void;
  onConfirm: (payload: RetireConfirmPayload) => void;
}
