import { useCallback, useEffect, useRef, useState } from 'react';
import {
  deleteStreamKey,
  readStreamKey,
  saveStreamKey,
} from '../services/secretStore';
import { maskStreamKey, sanitizeStreamError } from '../utils/security';

export interface UseStreamKeyResult {
  hasKey: boolean;
  maskedKey: string;
  loading: boolean;
  error: string | null;
  saveKey: (rawKey: string) => Promise<boolean>;
  clearKey: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Manages the user's YouTube Stream Key via hardware-backed Keystore/Keychain.
 * Only exposes a masked string to UI components to minimize secret exposure.
 */
export function useStreamKey(): UseStreamKeyResult {
  const [hasKey, setHasKey] = useState(false);
  const [maskedKey, setMaskedKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    if (mountedRef.current) {
      setLoading(true);
      setError(null);
    }
    try {
      const value = await readStreamKey();
      if (!mountedRef.current) return;
      setHasKey(Boolean(value));
      setMaskedKey(value ? maskStreamKey(value) : '');
    } catch (err) {
      if (!mountedRef.current) return;
      setHasKey(false);
      setMaskedKey('');
      setError(sanitizeStreamError(err));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveKey = useCallback(async (rawKey: string): Promise<boolean> => {
    if (mountedRef.current) setError(null);
    try {
      await saveStreamKey(rawKey);
      const clean = rawKey.trim();
      if (mountedRef.current) {
        setHasKey(true);
        setMaskedKey(maskStreamKey(clean));
      }
      return true;
    } catch (err) {
      if (mountedRef.current) {
        setError(sanitizeStreamError(err, [rawKey]));
      }
      return false;
    }
  }, []);

  const clearKey = useCallback(async () => {
    if (mountedRef.current) setError(null);
    try {
      await deleteStreamKey();
      if (mountedRef.current) {
        setHasKey(false);
        setMaskedKey('');
      }
    } catch (err) {
      if (mountedRef.current) setError(sanitizeStreamError(err));
    }
  }, []);

  return {
    hasKey,
    maskedKey,
    loading,
    error,
    saveKey,
    clearKey,
    refresh,
  };
}
