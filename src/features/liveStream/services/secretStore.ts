import * as Keychain from 'react-native-keychain';
import { STREAM_KEY_SECRET_ALIAS } from '../constants';
import { isValidStreamKey } from '../utils/security';

const STREAM_KEY_USERNAME = 'youtube_stream_key';

/**
 * Hardware-backed secret storage adapter powered by `react-native-keychain`:
 * - Android: Android Keystore (AES-GCM, no biometric prompt required)
 * - iOS: Keychain Services (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`)
 *
 * Never stores secrets in AsyncStorage, MMKV, or persisted JS state.
 */
export interface SecretStoreAdapter {
  save(alias: string, secret: string): Promise<void>;
  read(alias: string): Promise<string | null>;
  remove(alias: string): Promise<void>;
}

const keychainSecretStore: SecretStoreAdapter = {
  async save(alias, secret) {
    const result = await Keychain.setGenericPassword(
      STREAM_KEY_USERNAME,
      secret,
      {
        service: alias,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        storage: Keychain.STORAGE_TYPE.AES_GCM_NO_AUTH,
      },
    );
    if (!result) {
      throw new Error(
        'Failed to store stream key securely in device Keychain.',
      );
    }
  },
  async read(alias) {
    const credentials = await Keychain.getGenericPassword({
      service: alias,
    });
    if (!credentials) return null;
    return credentials.password || null;
  },
  async remove(alias) {
    await Keychain.resetGenericPassword({ service: alias });
  },
};

let activeStore: SecretStoreAdapter = keychainSecretStore;

/** Allows injecting a test double cleanly. */
export function setSecretStoreAdapter(adapter: SecretStoreAdapter): void {
  activeStore = adapter;
}

export async function saveStreamKey(streamKey: string): Promise<void> {
  const clean = streamKey.trim();
  if (!isValidStreamKey(clean)) {
    throw new Error(
      'Enter a valid YouTube stream key (8–128 letters, numbers, hyphens, or underscores).',
    );
  }
  await activeStore.save(STREAM_KEY_SECRET_ALIAS, clean);
}

export async function readStreamKey(): Promise<string | null> {
  const value = await activeStore.read(STREAM_KEY_SECRET_ALIAS);
  return value && value.trim().length > 0 ? value.trim() : null;
}

export async function deleteStreamKey(): Promise<void> {
  await activeStore.remove(STREAM_KEY_SECRET_ALIAS);
}
