import type { MatchStatus } from '../../../types/api';

export interface MatchCardProps {
  teamAName: string;
  teamBName: string;
  scoreA?: string;
  scoreB?: string;
  cupName?: string;
  stageLabel?: string;
  status: MatchStatus;
  time?: string | null;
  venue?: string;
  ctaLabel?: string;
  onPress: () => void;
}
