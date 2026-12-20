import { apiRequest } from '../common/client';
import type {
  Cup,
  CupDetails,
  CupStatsResponse,
  PlayerProfileResponse,
} from '../../types/api';

export const ViewerCupsApi = {
  list: (after = 0, signal?: AbortSignal) =>
    apiRequest<Cup[]>(`/v1/cups?after=${after}`, { signal }),

  details: (cupId: number, signal?: AbortSignal) =>
    apiRequest<CupDetails>(`/v1/cups/${cupId}`, { signal }),

  stats: (cupId: number, signal?: AbortSignal) =>
    apiRequest<CupStatsResponse>(`/v1/cups/${cupId}/stats`, { signal }),

  playerProfile: (cupId: number, playerId: number, signal?: AbortSignal) =>
    apiRequest<PlayerProfileResponse>(`/v1/cups/${cupId}/players/${playerId}`, {
      signal,
    }),
};
