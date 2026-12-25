import { useCallback, useEffect, useState } from 'react';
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

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const value = await readStreamKey();
      setHasKey(Boolean(value));
      setMaskedKey(value ? maskStreamKey(value) : '');
    } catch (err) {
      setHasKey(false);
      setMaskedKey('');
      setError(sanitizeStreamError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveKey = useCallback(async (rawKey: string): Promise<boolean> => {
    setError(null);
    try {
      await saveStreamKey(rawKey);
      const clean = rawKey.trim();
      setHasKey(true);
      setMaskedKey(maskStreamKey(clean));
      return true;
    } catch (err) {
      setError(sanitizeStreamError(err, [rawKey]));
      return false;
    }
  }, []);

  const clearKey = useCallback(async () => {
    setError(null);
    try {
      await deleteStreamKey();
      setHasKey(false);
      setMaskedKey('');
    } catch (err) {
      setError(sanitizeStreamError(err));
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
