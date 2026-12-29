import { apiRequest } from './common/client';
import { buildFormData, type UploadImageFile } from '../utils/formData';
import type {
  AppMode,
  CareerStatsResponse,
  MeResponse,
  UserProfile,
} from '../types/api';

export interface AuthTokensResponse {
  token: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
  roles?: AppMode[];
}

export interface UpdateProfilePayload extends Partial<UserProfile> {
  avatarFile?: UploadImageFile;
}

export interface RequestOtpResponse {
  expiresIn: number;
  cooldownSeconds?: number;
}

export const AuthApi = {
  requestOtp: (phone: string) =>
    apiRequest<RequestOtpResponse>('/v1/auth/code', {
      method: 'POST',
      body: { phone },
      auth: false,
    }),

  verifyOtp: (phone: string, code: string, becomeCreator?: boolean) =>
    apiRequest<AuthTokensResponse>('/v1/auth/verify', {
      method: 'POST',
      body:
        becomeCreator === undefined
          ? { phone, code }
          : { phone, code, becomeCreator },
      auth: false,
    }),

  deleteAccount: () =>
    apiRequest<void>('/v1/me', {
      method: 'DELETE',
    }),

  refresh: (refreshToken: string) =>
    apiRequest<AuthTokensResponse>('/v1/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
      auth: false,
    }),

  logout: () =>
    apiRequest<void>('/v1/auth/session', {
      method: 'DELETE',
    }),

  getMe: (signal?: AbortSignal) => apiRequest<MeResponse>('/v1/me', { signal }),

  updateProfile: ({ avatarFile, ...fields }: UpdateProfilePayload) =>
    apiRequest<UserProfile>('/v1/me', {
      method: 'PATCH',
      body: avatarFile
        ? buildFormData(fields, { name: 'avatar', file: avatarFile })
        : fields,
    }),

  getCareerStats: (signal?: AbortSignal) =>
    apiRequest<CareerStatsResponse>('/v1/me/stats', { signal }),
};
