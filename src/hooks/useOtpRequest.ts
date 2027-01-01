import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AuthApi,
  createOtpIdempotencyKey,
  shouldReuseOtpIdempotencyKey,
  type RequestOtpResponse,
} from '../apis/auth';

export interface OtpRequestResult {
  response: RequestOtpResponse;
  cooldownSeconds?: number;
}

function parseCooldownSeconds(
  res: RequestOtpResponse | undefined,
): number | undefined {
  return typeof res?.cooldownSeconds === 'number' && res.cooldownSeconds > 0
    ? Math.ceil(res.cooldownSeconds)
    : undefined;
}

export function useOtpRequest() {
  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const idempotencyRef = useRef<{ phone: string; key: string } | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isMounted = useCallback(() => mountedRef.current, []);

  const resetForPhoneChange = useCallback((nextPhone: string) => {
    if (idempotencyRef.current && idempotencyRef.current.phone !== nextPhone) {
      idempotencyRef.current = null;
    }
  }, []);

  const requestOtp = useCallback(
    async (phone: string): Promise<OtpRequestResult | null> => {
      if (inFlightRef.current) return null;
      inFlightRef.current = true;
      if (mountedRef.current) setIsRequesting(true);

      const idempotencyKey =
        idempotencyRef.current?.phone === phone
          ? idempotencyRef.current.key
          : createOtpIdempotencyKey();
      idempotencyRef.current = { phone, key: idempotencyKey };

      try {
        const response = await AuthApi.requestOtp(phone, { idempotencyKey });
        idempotencyRef.current = null;
        return {
          response,
          cooldownSeconds: parseCooldownSeconds(response),
        };
      } catch (err) {
        if (!shouldReuseOtpIdempotencyKey(err)) {
          idempotencyRef.current = null;
        }
        throw err;
      } finally {
        inFlightRef.current = false;
        if (mountedRef.current) setIsRequesting(false);
      }
    },
    [],
  );

  return {
    requestOtp,
    isRequesting,
    resetForPhoneChange,
    isMounted,
  };
}
