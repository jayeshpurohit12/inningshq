import { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CreatorMatchesApi } from '../../../apis/creator/matches';
import {
  QueryKeys,
  useMatchSnapshotQuery,
} from '../../../hooks/useTournamentQueries';
import { extractYouTubeId } from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';

export interface UseMatchYouTubeLinkResult {
  savedWatchUrl: string;
  saving: boolean;
  error: string | null;
  clearError: () => void;
  saveWatchUrl: (rawUrl: string) => Promise<boolean>;
}

/**
 * Saves or clears the public YouTube Live watch URL (`match.video`) on the
 * backend so viewers can watch inside WatchLiveScreen. Can be added before
 * going live or updated later at any time.
 */
export function useMatchYouTubeLink(
  matchId: number,
  cupId?: number,
): UseMatchYouTubeLinkResult {
  const queryClient = useQueryClient();
  const { data: match } = useMatchSnapshotQuery(matchId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const saveWatchUrl = useCallback(
    async (rawUrl: string): Promise<boolean> => {
      setError(null);
      const trimmed = rawUrl.trim();
      if (trimmed && !extractYouTubeId(trimmed)) {
        setError(
          'Enter a valid HTTPS YouTube link (youtube.com/live/..., watch?v=..., or youtu.be/...).',
        );
        return false;
      }

      if (!match) {
        setError('Match details are still loading. Try again in a moment.');
        return false;
      }

      setSaving(true);
      try {
        const updated = await CreatorMatchesApi.updateMetadata(matchId, {
          revision: match.revision,
          video: trimmed || null,
        });
        queryClient.setQueryData(QueryKeys.match(matchId), updated);
        queryClient.invalidateQueries({ queryKey: QueryKeys.liveMatches });
        if (cupId) {
          queryClient.invalidateQueries({ queryKey: QueryKeys.cup(cupId) });
        }
        return true;
      } catch (err) {
        setError(getErrorMessage(err, 'Could not save YouTube watch link.'));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [cupId, match, matchId, queryClient],
  );

  return {
    savedWatchUrl: match?.video ?? '',
    saving,
    error,
    clearError,
    saveWatchUrl,
  };
}
