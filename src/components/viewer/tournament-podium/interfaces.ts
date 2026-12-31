import type { Team } from '../../../types/api';

export interface TournamentPodiumProps {
  champion?: Team | null;
  runnerUp?: Team | null;
  thirdPlace?: Team | null;
}
