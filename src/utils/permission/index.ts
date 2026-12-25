import { Platform } from 'react-native';
import {
  PERMISSIONS,
  RESULTS,
  check,
  checkMultiple,
  openSettings,
  request,
  requestMultiple,
  requestNotifications,
  type Permission,
  type PermissionStatus,
} from 'react-native-permissions';

export type AppPermissionKey = 'camera' | 'microphone';

export interface PermissionSummary {
  granted: boolean;
  blocked: boolean;
  status: PermissionStatus;
}

const ANDROID_NOTIFICATION_MIN_API = 33;

function resolveNativePermission(key: AppPermissionKey): Permission {
  if (Platform.OS === 'ios') {
    return key === 'camera'
      ? PERMISSIONS.IOS.CAMERA
      : PERMISSIONS.IOS.MICROPHONE;
  }
  return key === 'camera'
    ? PERMISSIONS.ANDROID.CAMERA
    : PERMISSIONS.ANDROID.RECORD_AUDIO;
}

export function isPermissionGranted(
  status?: PermissionStatus | string,
): boolean {
  return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
}

export function isPermissionBlocked(
  status?: PermissionStatus | string,
): boolean {
  return status === RESULTS.BLOCKED;
}

function summarize(status: PermissionStatus): PermissionSummary {
  return {
    granted: isPermissionGranted(status),
    blocked: isPermissionBlocked(status),
    status,
  };
}

/** Check a single cross-platform permission without prompting the user. */
export async function checkAppPermission(
  key: AppPermissionKey,
): Promise<PermissionSummary> {
  const status = await check(resolveNativePermission(key));
  return summarize(status);
}

/** Request a single cross-platform permission. */
export async function requestAppPermission(
  key: AppPermissionKey,
): Promise<PermissionSummary> {
  const status = await request(resolveNativePermission(key));
  return summarize(status);
}

/** Check multiple cross-platform permissions at once. */
export async function checkAppPermissions<
  const T extends readonly AppPermissionKey[],
>(keys: T): Promise<Record<T[number], PermissionSummary>> {
  const nativeMap = keys.map(key => ({
    key,
    native: resolveNativePermission(key),
  }));
  const statuses = await checkMultiple(nativeMap.map(item => item.native));
  return Object.fromEntries(
    nativeMap.map(item => [item.key, summarize(statuses[item.native])]),
  ) as Record<T[number], PermissionSummary>;
}

/** Request multiple cross-platform permissions at once. */
export async function requestAppPermissions<
  const T extends readonly AppPermissionKey[],
>(keys: T): Promise<Record<T[number], PermissionSummary>> {
  const nativeMap = keys.map(key => ({
    key,
    native: resolveNativePermission(key),
  }));
  const statuses = await requestMultiple(nativeMap.map(item => item.native));
  return Object.fromEntries(
    nativeMap.map(item => [item.key, summarize(statuses[item.native])]),
  ) as Record<T[number], PermissionSummary>;
}

/**
 * Request notification permission where required (Android 13+ / iOS).
 * Older Android versions return granted immediately without prompting.
 */
export async function requestNotificationPermission(): Promise<PermissionSummary> {
  if (
    Platform.OS === 'android' &&
    (typeof Platform.Version !== 'number' ||
      Platform.Version < ANDROID_NOTIFICATION_MIN_API)
  ) {
    return summarize(RESULTS.GRANTED);
  }
  const result = await requestNotifications(['alert', 'sound']);
  return summarize(result.status);
}

/**
 * Convenience helper for live streaming / camera+mic capture flows.
 */
export async function requestBroadcastMediaPermissions(): Promise<{
  camera: boolean;
  microphone: boolean;
  notifications: boolean;
  anyBlocked: boolean;
}> {
  const results = await requestAppPermissions([
    'camera',
    'microphone',
  ] as const);
  const notifications =
    Platform.OS === 'android'
      ? await requestNotificationPermission()
      : summarize(RESULTS.GRANTED);

  return {
    camera: results.camera.granted,
    microphone: results.microphone.granted,
    notifications: notifications.granted,
    anyBlocked: results.camera.blocked || results.microphone.blocked,
  };
}

export { openSettings as openAppPermissionSettings };
