import { apiRequest } from '../common/client';
import type { MatchListItem, MatchSnapshot, ScoreEvent } from '../../types/api';

export const ViewerMatchesApi = {
  list: (
    params: {
      status?: 'upcoming' | 'live' | 'finished';
      cupId?: number;
      after?: number;
    } = {},
    signal?: AbortSignal,
  ) => {
    const q: string[] = [];
    if (params.status) q.push(`status=${params.status}`);
    if (params.cupId) q.push(`cupId=${params.cupId}`);
    if (params.after) q.push(`after=${params.after}`);
    const suffix = q.length ? `?${q.join('&')}` : '';
    return apiRequest<MatchListItem[]>(`/v1/matches${suffix}`, { signal });
  },

  live: (after = 0, signal?: AbortSignal) =>
    apiRequest<MatchListItem[]>(`/v1/matches/live?after=${after}`, { signal }),

  snapshot: (matchId: number, signal?: AbortSignal) =>
    apiRequest<MatchSnapshot>(`/v1/matches/${matchId}`, { signal }),

  history: (matchId: number, after = 0, signal?: AbortSignal) =>
    apiRequest<Array<{ revision: number; event: ScoreEvent }>>(
      `/v1/matches/${matchId}/events?after=${after}`,
      { signal },
    ),
};
