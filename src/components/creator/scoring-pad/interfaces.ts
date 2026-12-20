export type ExtraKey = 'wide' | 'noBall' | 'bye' | 'legBye' | 'penalty';

export interface ScoringPadProps {
  disabled?: boolean;
  undoDisabled?: boolean;
  isFreeHit?: boolean;
  onRun: (runs: number) => void;
  onSevenPlus: () => void;
  onExtra: (extra: ExtraKey) => void;
  onWicket: () => void;
  onUndo: () => void;
}
