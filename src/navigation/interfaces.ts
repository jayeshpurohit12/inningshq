import type routes from '../routes';

export type AuthStackParamList = {
  [routes.LOGIN]: undefined;
  [routes.OTP]: {
    phone: string;
    becomeCreator?: boolean;
    cooldownSeconds?: number;
  };
};

export type CreatorTabParamList = {
  [routes.CREATOR_DASHBOARD]: undefined;
  [routes.CREATOR_TEAMS]: { cupId?: number } | undefined;
  [routes.CREATOR_SCORE_HUB]: { cupId?: number } | undefined;
  [routes.CREATOR_TOURNAMENT]: { cupId?: number } | undefined;
  [routes.CREATOR_PROFILE]: undefined;
};

export type ViewerTabParamList = {
  [routes.VIEWER_HOME]: undefined;
  [routes.VIEWER_MATCHES]: { cupId?: number } | undefined;
  [routes.VIEWER_WATCH_HUB]: undefined;
  [routes.VIEWER_STANDINGS]: { cupId?: number } | undefined;
  [routes.VIEWER_PROFILE]: undefined;
};

export type AppStackParamList = {
  [routes.TABS]: undefined;
  [routes.CREATE_TOURNAMENT]: undefined;
  [routes.ADD_TEAM]: { cupId: number; teamId?: number };
  [routes.PLAYOFF_FORMAT]: { cupId: number };
  [routes.SCHEDULE_MATCH]: { cupId: number };
  [routes.TOSS]: { matchId: number; cupId: number };
  [routes.OPENING_PLAYERS]: { matchId: number; cupId: number };
  [routes.LIVE_SCORING]: { matchId: number; cupId: number };
  [routes.GO_LIVE]: { matchId: number; cupId?: number };
  [routes.WATCH_LIVE]: { matchId: number; cupId?: number };
  [routes.TEAMS]: { cupId: number };
  [routes.STANDINGS]: { cupId: number };
  [routes.SUPER_OVER]: { matchId: number; cupId: number };
  [routes.MATCH_RESULT]: { matchId: number; cupId: number };
  [routes.TOURNAMENT_COMPLETE]: { cupId: number };
  [routes.PLAYER_PROFILE]: { cupId: number; playerId: number };
};
