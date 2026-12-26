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
      overs?: number | null;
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

  createStreamSession: (
    matchId: number,
    payload: {
      privacyStatus?: 'public' | 'unlisted' | 'private';
      title?: string;
    } = {},
  ) =>
    apiRequest<{
      ingestUrl: string;
      streamKey: string;
      watchUrl: string | null;
      source: 'youtube_oauth' | 'server_key';
      privacyStatus: 'public' | 'unlisted' | 'private' | null;
    }>(`/v1/matches/${matchId}/stream-session`, {
      method: 'POST',
      body: payload,
      timeoutMs: 25_000,
    }),
};
