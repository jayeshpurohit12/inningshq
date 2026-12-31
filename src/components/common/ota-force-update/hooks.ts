import { useCallback, useEffect, useRef, useState } from 'react';
import {
  hotUpdater,
  isForceOtaUpdate,
  OtaUpdateInfo,
  useOtaDownloadProgress,
} from '../../../utils/app-updates';
import type { OtaForceUpdateStatus } from '.';

const AUTO_RESTART_DELAY_MS = 1250;

export const useOtaForceUpdate = (updateInfo: OtaUpdateInfo | null) => {
  const isForceOta = isForceOtaUpdate(updateInfo);
  const progressPercent = useOtaDownloadProgress();

  const [status, setStatus] = useState<OtaForceUpdateStatus>('downloading');

  const isMountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const startedBundleIdRef = useRef<string | null>(null);
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (reloadTimerRef.current) {
        clearTimeout(reloadTimerRef.current);
        reloadTimerRef.current = null;
      }
    };
  }, []);

  const startDownload = useCallback(async (target: OtaUpdateInfo) => {
    if (inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    if (reloadTimerRef.current) {
      clearTimeout(reloadTimerRef.current);
      reloadTimerRef.current = null;
    }

    setStatus('downloading');

    try {
      const updated = await target.updateBundle();
      if (!isMountedRef.current) {
        return;
      }

      if (!updated) {
        setStatus('error');
        return;
      }

      setStatus('restarting');
      reloadTimerRef.current = setTimeout(() => {
        if (!isMountedRef.current) {
          return;
        }
        Promise.resolve(hotUpdater.reload()).catch(() => {
          if (isMountedRef.current) {
            setStatus('error');
          }
        });
      }, AUTO_RESTART_DELAY_MS);
    } catch {
      if (isMountedRef.current) {
        setStatus('error');
      }
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!updateInfo || !isForceOtaUpdate(updateInfo)) {
      return;
    }

    if (startedBundleIdRef.current === updateInfo.id) {
      return;
    }

    startedBundleIdRef.current = updateInfo.id;
    startDownload(updateInfo);
  }, [updateInfo, startDownload]);

  const retryDownload = useCallback(() => {
    if (!updateInfo || !isForceOtaUpdate(updateInfo)) {
      return;
    }
    startDownload(updateInfo);
  }, [updateInfo, startDownload]);

  return {
    isVisible: isForceOta,
    status,
    displayPercent: status === 'restarting' ? 100 : progressPercent,
    retryDownload,
  };
};
