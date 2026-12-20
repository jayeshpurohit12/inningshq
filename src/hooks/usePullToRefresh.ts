import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_REFRESH_MS = 10_000;

export function usePullToRefresh(
  task: () => Array<Promise<unknown>> | Promise<unknown>,
  maxMs: number = MAX_REFRESH_MS,
) {
  const [refreshing, setRefreshing] = useState(false);
  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const taskRef = useRef(task);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  taskRef.current = task;

  const clearSafetyTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearSafetyTimer();
    };
  }, [clearSafetyTimer]);

  const onRefresh = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    if (mountedRef.current) setRefreshing(true);

    const stop = () => {
      clearSafetyTimer();
      inFlightRef.current = false;
      if (mountedRef.current) setRefreshing(false);
    };

    try {
      const result = taskRef.current();
      const pending = Array.isArray(result)
        ? Promise.allSettled(result)
        : Promise.resolve(result).catch(() => {});

      const timeoutPromise = new Promise<void>(resolve => {
        timerRef.current = setTimeout(resolve, maxMs);
      });

      await Promise.race([pending, timeoutPromise]);
    } catch {
      // Never leave RefreshControl stuck on unexpected sync throw.
    } finally {
      stop();
    }
  }, [clearSafetyTimer, maxMs]);

  return { refreshing, onRefresh };
}
