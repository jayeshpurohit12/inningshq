import type { BattingLine, Player } from '../../../types/api';

export interface RetiredReturnModalProps {
  visible: boolean;
  wickets: number;
  retiredBatters: Player[];
  batStats: Record<string, BattingLine>;
  onReturn: (playerId: number) => void;
  onEndInnings: () => void;
  onDismiss: () => void;
}
