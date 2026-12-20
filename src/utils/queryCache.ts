import type { QueryClient } from '@tanstack/react-query';
import { QueryKeys } from '../hooks/useTournamentQueries';
import type {
  Cup,
  CupDetails,
  FixtureSummary,
  MatchListItem,
  MatchSnapshot,
  MeResponse,
  Player,
  Team,
} from '../types/api';

function buildMatchListItemFromSnapshot(
  queryClient: QueryClient,
  game: MatchSnapshot,
): MatchListItem | null {
  // Prefer existing metadata from live/upcoming/finished lists so team & cup names stay exact.
  const cachedSources: Array<MatchListItem[] | undefined> = [
    queryClient.getQueryData<MatchListItem[]>(QueryKeys.liveMatches),
    queryClient.getQueryData<MatchListItem[]>(QueryKeys.matches('upcoming')),
    queryClient.getQueryData<MatchListItem[]>(QueryKeys.matches('live')),
    queryClient.getQueryData<MatchListItem[]>(QueryKeys.matches('finished')),
    queryClient.getQueryData<MatchListItem[]>(
      QueryKeys.matches(undefined, game.cup),
    ),
  ];
  for (const list of cachedSources) {
    const existing = list?.find(m => m.id === game.id);
    if (existing) {
      if (
        existing.revision > game.revision &&
        existing.status === game.status
      ) {
        return existing;
      }
      return {
        ...existing,
        stage: game.stage,
        a: game.a,
        b: game.b,
        time: game.time,
        venue: game.venue,
        video: game.video,
        status: game.status,
        revision: game.revision,
        state: game.state,
      };
    }
  }

  // Fallback to CupDetails cache when transitioning a match that wasn't in a list yet.
  const cup = queryClient.getQueryData<CupDetails>(QueryKeys.cup(game.cup));
  if (!cup) return null;
  const teamA = cup.teams.find(t => t.id === game.a);
  const teamB = cup.teams.find(t => t.id === game.b);
  return {
    id: game.id,
    cup: game.cup,
    cupName: cup.name,
    teamAName: teamA?.name,
    teamBName: teamB?.name,
    stage: game.stage,
    a: game.a,
    b: game.b,
    time: game.time,
    venue: game.venue,
    video: game.video,
    status: game.status,
    revision: game.revision,
    state: game.state,
  };
}

function updateMatchLists(
  queryClient: QueryClient,
  updater: (
    list: MatchListItem[],
    queryKey: readonly unknown[],
  ) => MatchListItem[] | null,
) {
  const queries = queryClient.getQueriesData<MatchListItem[]>({
    queryKey: ['matches'],
  });
  for (const [key, data] of queries) {
    if (!data) continue;
    const next = updater(data, key);
    if (next && next !== data) {
      queryClient.setQueryData(key, next);
    }
  }
}

function upsertSortedByTime(
  list: MatchListItem[],
  item: MatchListItem,
): MatchListItem[] {
  const idx = list.findIndex(m => m.id === item.id);
  const next =
    idx >= 0 ? list.map((m, i) => (i === idx ? item : m)) : [...list, item];
  next.sort((x, y) => {
    const tx = x.time ? Date.parse(x.time) : Number.MAX_SAFE_INTEGER;
    const ty = y.time ? Date.parse(y.time) : Number.MAX_SAFE_INTEGER;
    return tx - ty || x.id - y.id;
  });
  return next;
}

/**
 * Patch cup metadata across CupDetails, public cups list, and Me.created without refetching.
 */
export function patchCupMetaInCaches(queryClient: QueryClient, updated: Cup) {
  queryClient.setQueryData<CupDetails>(QueryKeys.cup(updated.id), prev =>
    prev ? { ...prev, ...updated } : prev,
  );

  queryClient.setQueryData<Cup[]>(QueryKeys.cups, prev => {
    if (!prev) return prev;
    const idx = prev.findIndex(c => c.id === updated.id);
    if (idx >= 0) {
      return prev.map((c, i) => (i === idx ? { ...c, ...updated } : c));
    }
    return updated.status === 'published' ? [updated, ...prev] : prev;
  });

  queryClient.setQueryData<MeResponse>(QueryKeys.me, prev => {
    if (!prev) return prev;
    const summary = {
      id: updated.id,
      name: updated.name,
      status: updated.status,
      format: updated.format,
      logo: updated.logo,
    };
    const idx = prev.created.findIndex(c => c.id === updated.id);
    const created =
      idx >= 0
        ? prev.created.map((c, i) => (i === idx ? { ...c, ...summary } : c))
        : [summary, ...prev.created];
    return { ...prev, created };
  });
}

/**
 * Add or update a newly created tournament in Me.created immediately after POST /v1/cups.
 */
export function addCreatedCupToMe(
  queryClient: QueryClient,
  cup: MeResponse['created'][number],
) {
  queryClient.setQueryData<MeResponse>(QueryKeys.me, prev => {
    if (!prev) return prev;
    const idx = prev.created.findIndex(c => c.id === cup.id);
    const created =
      idx >= 0
        ? prev.created.map((c, i) => (i === idx ? { ...c, ...cup } : c))
        : [cup, ...prev.created];
    return { ...prev, created };
  });
}

/**
 * Patch an existing fixture or append a newly scheduled fixture inside CupDetails & upcoming match lists.
 */
export function upsertFixtureInCaches(
  queryClient: QueryClient,
  cupId: number,
  fixture: FixtureSummary,
  extraMeta?: { cupName?: string; teamAName?: string; teamBName?: string },
) {
  let cupDetails = queryClient.getQueryData<CupDetails>(QueryKeys.cup(cupId));
  if (cupDetails) {
    const idx = cupDetails.fixtures.findIndex(f => f.id === fixture.id);
    if (idx >= 0) {
      const existing = cupDetails.fixtures[idx];
      if (
        existing.revision > fixture.revision &&
        existing.status === fixture.status
      ) {
        return;
      }
      cupDetails = {
        ...cupDetails,
        fixtures: cupDetails.fixtures.map((f, i) =>
          i === idx ? { ...f, ...fixture } : f,
        ),
      };
    } else {
      cupDetails = {
        ...cupDetails,
        fixtures: [...cupDetails.fixtures, fixture],
      };
    }
    queryClient.setQueryData(QueryKeys.cup(cupId), cupDetails);
  }

  if (fixture.status === 'scheduled') {
    const teamAName =
      extraMeta?.teamAName ??
      cupDetails?.teams.find(t => t.id === fixture.a)?.name;
    const teamBName =
      extraMeta?.teamBName ??
      cupDetails?.teams.find(t => t.id === fixture.b)?.name;
    const listItem: MatchListItem = {
      id: fixture.id,
      cup: fixture.cup,
      cupName: extraMeta?.cupName ?? cupDetails?.name,
      teamAName,
      teamBName,
      stage: fixture.stage,
      a: fixture.a,
      b: fixture.b,
      time: fixture.time,
      venue: fixture.venue,
      video: fixture.video,
      status: fixture.status,
      revision: fixture.revision,
    };
    updateMatchLists(queryClient, (list, key) => {
      const statusFilter = key[1];
      const cupFilter = key[2];
      if (cupFilter !== 0 && cupFilter !== cupId) return null;
      if (statusFilter === 'upcoming' || statusFilter === 'all') {
        return upsertSortedByTime(list, listItem);
      }
      return null;
    });
  }
}

/**
 * Remove a deleted match from CupDetails, liveMatches, all matches lists, and its snapshot cache.
 */
export function removeMatchFromCaches(
  queryClient: QueryClient,
  cupId: number,
  matchId: number,
) {
  queryClient.setQueryData<CupDetails>(QueryKeys.cup(cupId), prev =>
    prev
      ? {
          ...prev,
          fixtures: prev.fixtures.filter(f => f.id !== matchId),
        }
      : prev,
  );
  queryClient.setQueryData<MatchListItem[]>(QueryKeys.liveMatches, prev =>
    prev ? prev.filter(m => m.id !== matchId) : prev,
  );
  updateMatchLists(queryClient, list =>
    list.some(m => m.id === matchId)
      ? list.filter(m => m.id !== matchId)
      : null,
  );
  queryClient.removeQueries({ queryKey: QueryKeys.match(matchId) });
}

/**
 * Remove a deleted team and its players from CupDetails cache.
 */
export function removeTeamFromCupCache(
  queryClient: QueryClient,
  cupId: number,
  teamId: number,
) {
  queryClient.setQueryData<CupDetails>(QueryKeys.cup(cupId), prev =>
    prev
      ? {
          ...prev,
          teams: prev.teams.filter(t => t.id !== teamId),
          players: prev.players.filter(p => p.team !== teamId),
        }
      : prev,
  );
}

/**
 * Update a team name/icon in CupDetails and live/match lists (and optionally replace its players when IDs are known).
 */
export function patchTeamInCaches(
  queryClient: QueryClient,
  cupId: number,
  team: Team,
  players?: Player[],
) {
  queryClient.setQueryData<CupDetails>(QueryKeys.cup(cupId), prev => {
    if (!prev) return prev;
    const idx = prev.teams.findIndex(t => t.id === team.id);
    const teams =
      idx >= 0
        ? prev.teams.map((t, i) => (i === idx ? { ...t, ...team } : t))
        : [...prev.teams, team];
    const nextPlayers = players
      ? [...prev.players.filter(p => p.team !== team.id), ...players]
      : prev.players;
    return { ...prev, teams, players: nextPlayers };
  });

  const renameMatch = (m: MatchListItem): MatchListItem => {
    if (m.cup !== cupId) return m;
    if (m.a !== team.id && m.b !== team.id) return m;
    return {
      ...m,
      ...(m.a === team.id ? { teamAName: team.name } : {}),
      ...(m.b === team.id ? { teamBName: team.name } : {}),
    };
  };

  queryClient.setQueryData<MatchListItem[]>(QueryKeys.liveMatches, prev =>
    prev ? prev.map(renameMatch) : prev,
  );
  updateMatchLists(queryClient, list =>
    list.some(m => m.cup === cupId && (m.a === team.id || m.b === team.id))
      ? list.map(renameMatch)
      : null,
  );
}

/**
 * Update a single player in-place inside CupDetails cache.
 */
export function patchPlayerInCupCache(
  queryClient: QueryClient,
  cupId: number,
  player: Player,
) {
  queryClient.setQueryData<CupDetails>(QueryKeys.cup(cupId), prev => {
    if (!prev) return prev;
    const idx = prev.players.findIndex(p => p.id === player.id);
    if (idx < 0) return { ...prev, players: [...prev.players, player] };
    return {
      ...prev,
      players: prev.players.map((p, i) =>
        i === idx ? { ...p, ...player } : p,
      ),
    };
  });
}

/**
 * Transition a match to `live` across caches. Returns true if every cached list was updated without needing a refetch.
 */
export function transitionMatchToLive(
  queryClient: QueryClient,
  game: MatchSnapshot,
): boolean {
  const item = buildMatchListItemFromSnapshot(queryClient, game);

  // Always patch cup fixture status & revision if cached.
  queryClient.setQueryData<CupDetails>(QueryKeys.cup(game.cup), prev => {
    if (!prev) return prev;
    const idx = prev.fixtures.findIndex(f => f.id === game.id);
    if (idx < 0 || prev.fixtures[idx].revision > game.revision) return prev;
    return {
      ...prev,
      fixtures: prev.fixtures.map((f, i) =>
        i === idx ? { ...f, status: 'live', revision: game.revision } : f,
      ),
    };
  });

  if (!item) return false;

  const currentLive = queryClient.getQueryData<MatchListItem[]>(
    QueryKeys.liveMatches,
  );
  if (currentLive) {
    queryClient.setQueryData(
      QueryKeys.liveMatches,
      upsertSortedByTime(currentLive, item),
    );
  }

  updateMatchLists(queryClient, (list, key) => {
    const statusFilter = key[1];
    const cupFilter = key[2];
    if (cupFilter !== 0 && cupFilter !== game.cup) return null;
    if (statusFilter === 'live' || statusFilter === 'all') {
      return upsertSortedByTime(list, item);
    }
    if (statusFilter === 'upcoming') {
      return list.some(m => m.id === game.id)
        ? list.filter(m => m.id !== game.id)
        : null;
    }
    return null;
  });

  return true;
}

/**
 * Transition a match to `finished` across match & fixture caches immediately.
 * Callers should still invalidate `cup` / `cupStats` in background for server-computed standings & awards.
 */
export function transitionMatchToFinished(
  queryClient: QueryClient,
  game: MatchSnapshot,
) {
  const item = buildMatchListItemFromSnapshot(queryClient, game);

  queryClient.setQueryData<CupDetails>(QueryKeys.cup(game.cup), prev => {
    if (!prev) return prev;
    const idx = prev.fixtures.findIndex(f => f.id === game.id);
    if (idx < 0 || prev.fixtures[idx].revision > game.revision) return prev;
    return {
      ...prev,
      fixtures: prev.fixtures.map((f, i) =>
        i === idx
          ? {
              ...f,
              status: 'finished',
              revision: game.revision,
              ...(game.state.winner !== undefined
                ? { winner: game.state.winner }
                : {}),
            }
          : f,
      ),
    };
  });

  queryClient.setQueryData<MatchListItem[]>(QueryKeys.liveMatches, prev =>
    prev ? prev.filter(m => m.id !== game.id) : prev,
  );

  updateMatchLists(queryClient, (list, key) => {
    const statusFilter = key[1];
    const cupFilter = key[2];
    if (cupFilter !== 0 && cupFilter !== game.cup) return null;
    if (statusFilter === 'live' || statusFilter === 'upcoming') {
      return list.some(m => m.id === game.id)
        ? list.filter(m => m.id !== game.id)
        : null;
    }
    if (statusFilter === 'finished' || statusFilter === 'all') {
      if (!item) return null;
      const without = list.filter(m => m.id !== game.id);
      return [item, ...without];
    }
    return null;
  });
}
