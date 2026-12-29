import type { BallType, Cup, PlayoffFormat } from '../../../types/api';

export interface EditTournamentPayload {
  name: string;
  venue: string;
  overs: number;
  size: number;
  ballType: BallType;
  pointsPerWin: number;
  format: PlayoffFormat;
}

export interface EditTournamentModalProps {
  visible: boolean;
  cup: Cup;
  hasTeams: boolean;
  onSave: (payload: EditTournamentPayload) => Promise<void>;
  onClose: () => void;
}
