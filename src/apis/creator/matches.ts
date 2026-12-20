import { apiRequest } from '../common/client';
import type { MatchSnapshot, ScoreEvent } from '../../types/api';

export const CreatorMatchesApi = {
  recordEvent: (matchId: number, revision: number, event: ScoreEvent) =>
    apiRequest<MatchSnapshot>(`/v1/matches/${matchId}/events`, {
      method: 'POST',
      body: { revision, event },
      timeoutMs: 20_000,
    }),

  updateMetadata: (
    matchId: number,
    payload: {
      revision: number;
      video?: string | null;
      time?: string;
      venue?: string;
    },
  ) =>
    apiRequest<MatchSnapshot>(`/v1/matches/${matchId}`, {
      method: 'PATCH',
      body: payload,
      timeoutMs: 20_000,
    }),

  deleteMatch: (matchId: number) =>
    apiRequest<void>(`/v1/matches/${matchId}`, {
      method: 'DELETE',
    }),
};
