import { apiRequest } from '../common/client';
import { buildFormData, type UploadImageFile } from '../../utils/formData';
import type {
  BallType,
  Cup,
  CupStatus,
  MatchStage,
  OwnerPlayer,
  PlayerInput,
  PlayoffFormat,
  Team,
  UpdatePlayerInput,
} from '../../types/api';

export interface CreateCupPayload {
  name: string;
  venue: string;
  logo?: string | null;
  logoFile?: UploadImageFile;
  overs: number;
  size: number;
  format: PlayoffFormat;
  status?: CupStatus;
  ballType?: BallType;
  pointsPerWin?: number;
}

export interface CreateTeamPayload {
  name: string;
  icon: string;
  iconFile?: UploadImageFile;
  players: PlayerInput[];
}

export interface ScheduleFixturePayload {
  a: number;
  b: number;
  time: string;
  venue?: string;
  video?: string;
}

export interface CustomPlayoffPairing {
  stage: Extract<MatchStage, 'semi' | 'final'>;
  a: number;
  b: number;
  time?: string;
  venue?: string;
  video?: string;
  overs?: number;
}

export interface UpdateTeamPayload
  extends Partial<Omit<CreateTeamPayload, 'players'>> {
  players?: UpdatePlayerInput[];
}

export interface OwnerTeamDetail extends Team {
  locked: boolean;
  isFinished?: boolean;
  players: OwnerPlayer[];
}

export const CreatorCupsApi = {
  createCup: ({ logoFile, ...fields }: CreateCupPayload) =>
    apiRequest<{ id: number }>('/v1/cups', {
      method: 'POST',
      body: logoFile
        ? buildFormData(fields, { name: 'logo', file: logoFile })
        : fields,
    }),

  updateCup: (id: number, { logoFile, ...fields }: Partial<CreateCupPayload>) =>
    apiRequest<Cup>(`/v1/cups/${id}`, {
      method: 'PATCH',
      body: logoFile
        ? buildFormData(fields, { name: 'logo', file: logoFile })
        : fields,
    }),

  deleteCup: (id: number) =>
    apiRequest<void>(`/v1/cups/${id}`, { method: 'DELETE' }),

  getTeam: (cupId: number, teamId: number) =>
    apiRequest<OwnerTeamDetail>(`/v1/cups/${cupId}/teams/${teamId}`),

  addTeam: (cupId: number, { iconFile, ...fields }: CreateTeamPayload) =>
    apiRequest<{ id: number }>(`/v1/cups/${cupId}/teams`, {
      method: 'POST',
      body: iconFile
        ? buildFormData(
            { ...fields, icon: undefined },
            { name: 'icon', file: iconFile },
          )
        : fields,
    }),

  updateTeam: (
    cupId: number,
    teamId: number,
    { iconFile, ...fields }: UpdateTeamPayload,
  ) =>
    apiRequest<Team>(`/v1/cups/${cupId}/teams/${teamId}`, {
      method: 'PATCH',
      body: iconFile
        ? buildFormData(
            { ...fields, icon: undefined },
            { name: 'icon', file: iconFile },
          )
        : fields,
    }),

  updatePlayer: (
    cupId: number,
    teamId: number,
    playerId: number,
    payload: Partial<PlayerInput>,
  ) =>
    apiRequest<PlayerInput & { id: number }>(
      `/v1/cups/${cupId}/teams/${teamId}/players/${playerId}`,
      {
        method: 'PATCH',
        body: payload,
      },
    ),

  deleteTeam: (cupId: number, teamId: number) =>
    apiRequest<void>(`/v1/cups/${cupId}/teams/${teamId}`, {
      method: 'DELETE',
    }),

  scheduleFixture: (cupId: number, payload: ScheduleFixturePayload) =>
    apiRequest<{ id: number }>(`/v1/cups/${cupId}/fixtures`, {
      method: 'POST',
      body: payload,
    }),

  createCustomPlayoffs: (cupId: number, pairings: CustomPlayoffPairing[]) =>
    apiRequest<{ ids: number[] }>(`/v1/cups/${cupId}/playoffs`, {
      method: 'POST',
      body: { pairings },
    }),
};
