export type PlayoffFormat = 'top3' | 'top4' | 'standard' | 'custom';
export type CupStatus = 'draft' | 'published';
export type BallType = 'tennis' | 'leather';
export type PlayerGender = 'male' | 'female' | 'other' | 'unspecified';
export type PlayerRole = 'captain' | 'vice' | 'player';
export type MatchStage = 'league' | 'semi' | 'final';
export type MatchStatus = 'scheduled' | 'live' | 'finished';
export type ExtraType = 'wide' | 'noBall' | 'bye' | 'legBye' | 'penalty';
export type WicketType =
  | 'bowled'
  | 'caught'
  | 'lbw'
  | 'stumped'
  | 'runOut'
  | 'hitWicket';
export type QualificationStatus =
  | 'clinched_final'
  | 'qualified'
  | 'contending'
  | 'eliminated'
  | 'pending_selection';
export type AppMode = 'viewer' | 'creator';

export interface UserProfile {
  name: string | null;
  avatar: string | null;
}

export interface Cup {
  id: number;
  name: string;
  venue: string;
  logo: string | null;
  size: number;
  overs: number;
  format: PlayoffFormat;
  status: CupStatus;
  ballType: BallType;
  pointsPerWin: number;
}

export interface Team {
  id: number;
  cup: number;
  icon: string;
  name: string;
}

export interface Player {
  id: number;
  team: number;
  name: string;
  role: PlayerRole;
  avatar?: string | null;
}

export interface PlayerInput {
  name: string;
  phone: string;
  gender: PlayerGender;
  role: PlayerRole;
}

export interface OwnerPlayer extends PlayerInput {
  id: number;
  deleted?: boolean;
}

export interface UpdatePlayerInput {
  id?: number;
  name: string;
  phone?: string;
  gender: PlayerGender;
  role: PlayerRole;
}

export interface StandingRow {
  id: number;
  name: string;
  played: number;
  won: number;
  lost: number;
  points: number;
  forRuns: number;
  against: number;
  faced: number;
  bowled: number;
  nrr: number;
  qualification: QualificationStatus;
}

export interface AwardEntry {
  id: number;
  name?: string;
  avatar?: string | null;
  runs: number;
  balls: number;
  wickets: number;
  conceded: number;
  fielding: number;
  reason: string;
}

export interface AwardsSummary {
  batter: AwardEntry | null;
  bowler: AwardEntry | null;
  fielder: AwardEntry | null;
  mvp: AwardEntry | null;
}

export interface FixtureSummary {
  id: number;
  cup: number;
  stage: MatchStage;
  bracketLabel: string;
  a: number;
  b: number;
  time: string | null;
  venue: string;
  video: string | null;
  overs?: number | null;
  status: MatchStatus;
  revision: number;
  winner?: number;
}

export interface CupDetails extends Cup {
  isOwner?: boolean;
  isFinished?: boolean;
  teams: Team[];
  players: Player[];
  standings: StandingRow[];
  fixtures: FixtureSummary[];
  champion?: number;
  awards: AwardsSummary | null;
}

export interface RecentDelivery {
  total: number;
  batRuns?: number;
  extra?: ExtraType;
  wicket?: WicketType;
  balls: number;
  out?: number;
  fielder?: number;
  milestone?: 50 | 100;
  overCompleted?: number;
}

export type DismissalKind = WicketType | 'retiredOut';

export type RetireKind = 'retiredHurt' | 'retiredOut';

export interface BattingLine {
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  retiredHurt?: boolean;
  retiredAbsent?: boolean;
  out?: { kind: DismissalKind; bowler?: number; fielder?: number };
}

export interface BowlingLine {
  runs: number;
  balls: number;
  wickets: number;
}

export interface InningsState {
  team: number;
  field: number;
  target: number;
  superOver: boolean;
  started?: boolean;
  closed?: boolean;
  allOut?: boolean;
  runs: number;
  balls: number;
  wickets: number;
  extras: number;
  freeHit: boolean;
  striker?: number | null;
  partner?: number | null;
  bowler?: number | null;
  lastBowler?: number;
  lastBatterIn?: number | null;
  bat: Record<string, BattingLine>;
  bowl: Record<string, BowlingLine>;
  recent: RecentDelivery[];
}

export interface MatchState {
  toss?: { type: 'toss'; winner: number; choice: 'bat' | 'bowl' };
  innings?: InningsState[];
  winner?: number;
}

export type BroadcastTrigger =
  | { type: 'FOUR'; runs: 4 }
  | { type: 'SIX'; runs: 6 }
  | {
      type: 'WICKET';
      kind: WicketType;
      dismissedId?: number;
      dismissedName?: string;
      fielderId?: number;
      fielderName?: string;
    }
  | { type: 'FIFTY' | 'HUNDRED'; playerId?: number; playerName?: string }
  | { type: 'OVER_COMPLETE'; over: number; runs: number; wickets: number }
  | { type: 'NEW_BATTER'; playerId: number; playerName?: string }
  | {
      type: 'MATCH_COMPLETE';
      winnerId: number;
      winnerName?: string;
      mvp: AwardEntry | null;
    };

export interface OverlayState {
  team: number;
  teamName?: string;
  bowlingTeamName?: string;
  runs: number;
  wickets: number;
  overs: string;
  runRate: number;
  requiredRate: number | null;
  event: RecentDelivery | null;
  triggers: BroadcastTrigger[];
  freeHit: boolean;
  striker?: number | null;
  strikerName?: string;
  partner?: number | null;
  partnerName?: string;
  bowler?: number | null;
  bowlerName?: string;
  target: number;
  superOver: boolean;
}

export interface MatchSnapshot {
  id: number;
  cup: number;
  stage: MatchStage;
  a: number;
  b: number;
  time: string | null;
  venue: string;
  video: string | null;
  overs?: number | null;
  status: MatchStatus;
  revision: number;
  state: MatchState;
  overlay?: OverlayState;
  awards?: AwardsSummary;
}

export interface MatchListItem {
  id: number;
  cup: number;
  cupName?: string;
  teamAName?: string;
  teamBName?: string;
  stage: MatchStage;
  a: number;
  b: number;
  time: string | null;
  venue: string;
  video: string | null;
  overs?: number | null;
  status: MatchStatus;
  revision: number;
  state?: MatchState;
}

export interface MeResponse {
  profile: UserProfile;
  roles?: AppMode[];
  created: Array<{
    id: number;
    name: string;
    status: CupStatus;
    format: PlayoffFormat;
    logo: string | null;
    isFinished?: boolean;
  }>;
  memberships: Array<{
    id: number;
    cup: number;
    team: number;
    name: string;
    role: PlayerRole;
    teamName: string;
    cupName: string;
  }>;
}

export interface DerivedPlayerStats {
  id: number;
  name?: string;
  matches: number;
  batting: {
    runs: number;
    balls: number;
    fours: number;
    sixes: number;
    outs: number;
    highest: number;
    strikeRate: number;
  };
  bowling: {
    balls: number;
    overs: string;
    runs: number;
    wickets: number;
    economy: number;
  };
  fielding: { dismissals: number };
  mvp: number;
}

export interface CupStatsResponse {
  cupId: number;
  matchesCompleted: number;
  batting: DerivedPlayerStats[];
  bowling: DerivedPlayerStats[];
  fielding: DerivedPlayerStats[];
  mvp: DerivedPlayerStats[];
  awards: AwardsSummary | null;
}

export interface PlayerRecentMatch {
  matchId: number;
  stage: MatchStage;
  opponentId: number;
  opponentName: string;
  opponentIcon: string;
  result: 'W' | 'L' | 'T';
  time: string | null;
  bat: { runs: number; balls: number; notOut: boolean } | null;
  bowl: { wickets: number; runs: number; overs: string } | null;
  fielding: number;
  mvpPoints: number;
}

export interface PlayerProfileDetails {
  batting: {
    innings: number;
    notOuts: number;
    average: number;
    thirties?: number;
    fifties: number;
    hundreds: number;
    ducks: number;
    highestNotOut: boolean;
    boundaryRunsPct: number;
  };
  bowling: {
    innings: number;
    average: number;
    strikeRate: number;
    bestWickets: number;
    bestRuns: number;
    threeWickets: number;
    fiveWickets?: number;
  };
  fielding: {
    catches: number;
    runOuts: number;
    stumpings: number;
  };
}

export interface PlayerProfileResponse {
  id: number;
  team: number;
  teamName: string;
  teamIcon?: string;
  name: string;
  gender?: string;
  role: PlayerRole;
  avatar?: string | null;
  cupId: number;
  cupName: string;
  stats: DerivedPlayerStats;
  details?: PlayerProfileDetails;
  recentMatches?: PlayerRecentMatch[];
}

export interface CareerStatsResponse {
  tournaments: number;
  matches: number;
  batting: DerivedPlayerStats['batting'] & {
    innings?: number;
    notOuts?: number;
    highestNotOut?: boolean;
    average?: number;
    thirties?: number;
    fifties?: number;
    hundreds?: number;
    ducks?: number;
    boundaryRunsPct?: number;
  };
  bowling: DerivedPlayerStats['bowling'] & {
    innings?: number;
    average?: number;
    strikeRate?: number;
    bestWickets?: number;
    bestRuns?: number;
    threeWickets?: number;
    fiveWickets?: number;
  };
  fielding: {
    dismissals: number;
    catches?: number;
    runOuts?: number;
    stumpings?: number;
  };
  mvp: number;
}

export type ScoreEvent =
  | { type: 'toss'; winner: number; choice: 'bat' | 'bowl' }
  | { type: 'open'; striker: number; partner: number; bowler: number }
  | {
      type: 'ball';
      runs?: number;
      extra?: ExtraType;
      offBat?: boolean;
      wicket?: WicketType;
      fielder?: number;
      out?: number;
    }
  | { type: 'change'; batter?: number; bowler?: number }
  | { type: 'retire'; batter: number; kind: RetireKind }
  | { type: 'endInnings' }
  | { type: 'undo' };
