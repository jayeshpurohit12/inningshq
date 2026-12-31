import {
  HotUpdater,
  insights,
  useHotUpdaterStore,
} from '@hot-updater/react-native';
import Config from 'react-native-config';

const baseUrl = (Config.HOT_UPDATER_SUPABASE_URL ?? '')
  .trim()
  .replace(/\/+$/, '');
const apiKey = (Config.HOT_UPDATER_API_KEY ?? '').trim();

export const hotUpdater = HotUpdater.init({
  baseURL: `${baseUrl}/functions/v1/hot-updater-v1`,
  requestHeaders: apiKey ? { 'x-api-key': apiKey } : undefined,
  plugins: [insights()],
});

export type OtaUpdateInfo = NonNullable<
  Awaited<ReturnType<typeof hotUpdater.checkForUpdate>>
>;

export const clampProgressPercent = (progress: number): number => {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(100, Math.max(0, Math.round(progress * 100)));
};

export const useOtaDownloadProgress = (): number =>
  useHotUpdaterStore(state => clampProgressPercent(state.progress));

export const isForceOtaUpdate = (
  updateInfo: OtaUpdateInfo | null | undefined,
): boolean =>
  Boolean(
    updateInfo &&
      (updateInfo.shouldForceUpdate || updateInfo.status === 'ROLLBACK'),
  );

export const isAppUpdateAvailable = async (): Promise<
  OtaUpdateInfo | false | null
> => {
  if (!baseUrl) {
    return null;
  }

  try {
    const updateInfo = await hotUpdater.checkForUpdate({
      updateStrategy: 'fingerprint',
    });

    if (!updateInfo) {
      return false;
    }

    if (
      updateInfo.transitionKind === 'ADOPT_RELEASE' ||
      (updateInfo.id && updateInfo.id === hotUpdater.getBundleId())
    ) {
      await updateInfo.updateBundle().catch(() => {});
      return false;
    }

    return updateInfo;
  } catch {
    return null;
  }
};
