import { apiRequest } from './common/client';
import { ApiError } from '../utils/error';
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

export interface RequestOtpOptions {
  idempotencyKey?: string;
}

export function createOtpIdempotencyKey(): string {
  const bytes = new Uint8Array(16);
  const cryptoObj = (
    globalThis as {
      crypto?: { getRandomValues?: (arr: Uint8Array) => Uint8Array };
    }
  ).crypto;
  if (typeof cryptoObj?.getRandomValues === 'function') {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export function shouldReuseOtpIdempotencyKey(err: unknown): boolean {
  if (!(err instanceof ApiError)) return true;
  if (err.status === 0 || err.status === 408 || err.status >= 500) return true;
  return err.status === 409 && /already being sent/i.test(err.message);
}

export const AuthApi = {
  requestOtp: (phone: string, options?: RequestOtpOptions) =>
    apiRequest<RequestOtpResponse>('/v1/auth/code', {
      method: 'POST',
      body: { phone },
      ...(options?.idempotencyKey
        ? { headers: { 'X-Idempotency-Key': options.idempotencyKey } }
        : {}),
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
