import type {
  AwardEntry,
  InningsState,
  MatchStage,
  Player,
  RecentDelivery,
  Team,
} from '../types/api';

export function formatOvers(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

export function formatInningsScore(
  innings: Pick<InningsState, 'runs' | 'wickets' | 'balls'>,
): string {
  return `${innings.runs}/${innings.wickets} (${formatOvers(innings.balls)})`;
}

export function formatTeamScore(
  innings: readonly InningsState[] | undefined,
  teamId: number,
): string | null {
  if (!innings?.length) return null;
  for (let i = innings.length - 1; i >= 0; i -= 1) {
    const inn = innings[i];
    if (inn.team === teamId) {
      return formatInningsScore(inn);
    }
  }
  return null;
}

export function calcStrikeRate(runs: number, balls: number): string {
  if (!balls) return '0.0';
  return ((runs * 100) / balls).toFixed(1);
}

export function calcEconomy(runs: number, balls: number): string {
  if (!balls) return '0.0';
  return ((runs * 6) / balls).toFixed(1);
}

export function formatNrr(nrr: number): string {
  return `${nrr >= 0 ? '+' : ''}${nrr.toFixed(2)}`;
}

export function teamInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 3).toUpperCase();
}

export function formatBallLabel(d: RecentDelivery): string {
  if (d.wicket) return 'W';
  if (d.extra === 'wide') return d.total > 1 ? `Wd+${d.total - 1}` : 'Wd';
  if (d.extra === 'noBall') return d.total > 1 ? `Nb+${d.total - 1}` : 'Nb';
  if (d.extra === 'bye') return `${d.total}B`;
  if (d.extra === 'legBye') return `${d.total}LB`;
  if (d.extra === 'penalty') return `P${d.total}`;
  return d.total === 0 ? '•' : String(d.total);
}

export function formatMatchDate(iso: string | null): string {
  if (!iso) return 'TBD';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'TBD';
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMatchTime(iso: string | null): string {
  if (!iso) return 'TBD';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'TBD';
  return d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function extractYouTubeId(
  url: string | null | undefined,
): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (
      u.protocol !== 'https:' ||
      u.username ||
      u.password ||
      !['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(
        u.hostname,
      )
    ) {
      return null;
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.slice(1);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (u.pathname === '/watch') {
      const id = u.searchParams.get('v') ?? '';
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const m = u.pathname.match(/^\/(?:live|embed)\/([a-zA-Z0-9_-]{11})$/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

export function formatRoleLabel(role: 'captain' | 'vice' | 'player'): string {
  if (role === 'captain') return 'Captain';
  if (role === 'vice') return 'Vice-captain';
  return 'Player';
}

export function formatRoleShort(role: 'captain' | 'vice' | 'player'): string {
  if (role === 'captain') return 'C';
  if (role === 'vice') return 'VC';
  return 'P';
}

export function formatStageLabel(stage?: MatchStage | null): string {
  if (stage === 'final') return 'Final';
  if (stage === 'semi') return 'Semi-final';
  return 'League';
}

export function calcMvpPoints(
  award: Pick<AwardEntry, 'runs' | 'wickets' | 'fielding'>,
): number {
  return award.runs + 20 * award.wickets + 8 * award.fielding;
}

export function buildPlayerTeamMap(
  teams: readonly Team[] = [],
  players: readonly Player[] = [],
): Map<number, Team> {
  const teamMap = new Map(teams.map(t => [t.id, t]));
  const map = new Map<number, Team>();
  for (const player of players) {
    const team = teamMap.get(player.team);
    if (team) map.set(player.id, team);
  }
  return map;
}

export function buildPlayerAvatarMap(
  players: readonly Player[] = [],
): Map<number, string> {
  const map = new Map<number, string>();
  for (const player of players) {
    if (player.avatar) map.set(player.id, player.avatar);
  }
  return map;
}

export function computeResultSummary(
  innings: readonly InningsState[],
  winner: Team | undefined,
  teamSize: number,
  hasSuperOver: boolean,
): string {
  if (!winner) return 'Match Completed';
  if (hasSuperOver) return `${winner.name} won the Super Over`;
  const [first, second] = innings;
  if (!first || !second) return `${winner.name} won`;
  if (second.team === winner.id && second.runs >= second.target) {
    const wktsLeft = Math.max(teamSize - 1 - second.wickets, 1);
    return `${winner.name} won by ${wktsLeft} ${wktsLeft === 1 ? 'wicket' : 'wickets'
      }`;
  }
  const runMargin = first.runs - second.runs;
  if (runMargin > 0) {
    return `${winner.name} won by ${runMargin} ${runMargin === 1 ? 'run' : 'runs'
      }`;
  }
  return `${winner.name} won`;
}
