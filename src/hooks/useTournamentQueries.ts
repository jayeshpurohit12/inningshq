import { useQuery } from '@tanstack/react-query';
import { AuthApi } from '../apis/auth';
import { ViewerCupsApi } from '../apis/viewer/cups';
import { ViewerMatchesApi } from '../apis/viewer/matches';

export const QueryKeys = {
  me: ['me'] as const,
  careerStats: ['careerStats'] as const,
  cups: ['cups'] as const,
  cup: (id: number) => ['cup', id] as const,
  cupStats: (id: number) => ['cupStats', id] as const,
  playerProfile: (cupId: number, playerId: number) =>
    ['playerProfile', cupId, playerId] as const,
  liveMatches: ['liveMatches'] as const,
  matches: (status?: string, cupId?: number) =>
    ['matches', status ?? 'all', cupId ?? 0] as const,
  match: (id: number) => ['match', id] as const,
  matchHistory: (id: number) => ['matchHistory', id] as const,
};

export function useMeQuery(enabled = true) {
  return useQuery({
    queryKey: QueryKeys.me,
    queryFn: ({ signal }) => AuthApi.getMe(signal),
    staleTime: 30_000,
    enabled,
  });
}

export function useCareerStatsQuery() {
  return useQuery({
    queryKey: QueryKeys.careerStats,
    queryFn: ({ signal }) => AuthApi.getCareerStats(signal),
    staleTime: 60_000,
  });
}

export function useCupsQuery() {
  return useQuery({
    queryKey: QueryKeys.cups,
    queryFn: ({ signal }) => ViewerCupsApi.list(0, signal),
    staleTime: 30_000,
  });
}

export function useCupDetailsQuery(cupId: number | undefined) {
  return useQuery({
    queryKey: QueryKeys.cup(cupId ?? 0),
    queryFn: ({ signal }) => ViewerCupsApi.details(cupId!, signal),
    staleTime: 25_000,
    enabled: Boolean(cupId),
  });
}

export function useCupStatsQuery(cupId: number | undefined) {
  return useQuery({
    queryKey: QueryKeys.cupStats(cupId ?? 0),
    queryFn: ({ signal }) => ViewerCupsApi.stats(cupId!, signal),
    staleTime: 45_000,
    enabled: Boolean(cupId),
  });
}

export function usePlayerProfileQuery(
  cupId: number | undefined,
  playerId: number | undefined,
) {
  return useQuery({
    queryKey: QueryKeys.playerProfile(cupId ?? 0, playerId ?? 0),
    queryFn: ({ signal }) =>
      ViewerCupsApi.playerProfile(cupId!, playerId!, signal),
    staleTime: 45_000,
    enabled: Boolean(cupId && playerId),
  });
}

export function useLiveMatchesQuery() {
  return useQuery({
    queryKey: QueryKeys.liveMatches,
    queryFn: ({ signal }) => ViewerMatchesApi.live(0, signal),
    staleTime: 15_000,
  });
}

export function useMatchesQuery(
  status?: 'upcoming' | 'live' | 'finished',
  cupId?: number,
) {
  return useQuery({
    queryKey: QueryKeys.matches(status, cupId),
    queryFn: ({ signal }) => ViewerMatchesApi.list({ status, cupId }, signal),
    staleTime: 15_000,
  });
}

export function useMatchSnapshotQuery(matchId: number | undefined) {
  return useQuery({
    queryKey: QueryKeys.match(matchId ?? 0),
    queryFn: ({ signal }) => ViewerMatchesApi.snapshot(matchId!, signal),
    staleTime: 5_000,
    enabled: Boolean(matchId),
  });
}

export function useMatchHistoryQuery(matchId: number | undefined) {
  return useQuery({
    queryKey: QueryKeys.matchHistory(matchId ?? 0),
    queryFn: ({ signal }) => ViewerMatchesApi.history(matchId!, 0, signal),
    staleTime: 10_000,
    enabled: Boolean(matchId),
  });
}
