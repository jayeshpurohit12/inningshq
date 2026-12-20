import { useCallback, useMemo } from 'react';
import { Share } from 'react-native';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import { useCupDetailsQuery } from '../../../hooks/useTournamentQueries';
import routes from '../../../routes';
import { buildPlayerTeamMap } from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import type { Props } from './interfaces';

export function useTournamentCompleteScreen({ route, navigation }: Props) {
  const { cupId } = route.params;
  const cupQuery = useCupDetailsQuery(cupId);
  const cup = cupQuery.data;

  const champion = useMemo(
    () => cup?.teams.find(t => t.id === cup.champion),
    [cup?.teams, cup?.champion],
  );
  const playerTeamMap = useMemo(
    () => buildPlayerTeamMap(cup?.teams, cup?.players),
    [cup?.teams, cup?.players],
  );

  const mvp = cup?.awards?.mvp;
  const mvpTeam = mvp ? playerTeamMap.get(mvp.id) : undefined;

  const { refreshing: isRefetching, onRefresh: handleRefresh } =
    usePullToRefresh(() => [cupQuery.refetch()]);

  const handleOpenPlayer = useCallback(
    (playerId: number) => {
      if (!Number.isSafeInteger(playerId) || playerId < 1) return;
      navigation.navigate(routes.PLAYER_PROFILE, { cupId, playerId });
    },
    [cupId, navigation],
  );

  const handleShare = useCallback(async () => {
    if (!cup) return;
    const lines = [
      `${champion?.name ?? 'Champions'} won ${cup.name}!`,
      mvp
        ? `Player of the Tournament: ${mvp.name ?? ''} (${mvp.reason})`
        : null,
    ].filter(Boolean);
    await Share.share({ message: lines.join('\n') }).catch(() => {});
  }, [cup, champion?.name, mvp]);

  const isLoading = cupQuery.isLoading && !cup;
  const isError = cupQuery.isError && !cup;
  const errorMessage = isError ? getErrorMessage(cupQuery.error) : '';

  return {
    cup,
    champion,
    playerTeamMap,
    mvp,
    mvpTeam,
    isLoading,
    isError,
    errorMessage,
    isRefetching,
    handleRefresh,
    handleOpenPlayer,
    handleShare,
  };
}
