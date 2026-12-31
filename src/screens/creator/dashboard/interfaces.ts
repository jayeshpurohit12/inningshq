import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { MatchListItem, MeResponse } from '../../../types/api';

export type Nav = NativeStackNavigationProp<AppStackParamList>;

export type CreatedCupItem = MeResponse['created'][number];

export interface CupCardProps {
  item: CreatedCupItem;
  onOpenFormat: (cupId: number) => void;
  onOpenTeams: (cupId: number) => void;
  onOpenSchedule: (cupId: number) => void;
  onOpenManage: (cupId: number) => void;
  onOpenComplete: (cupId: number) => void;
}

export interface LiveStripProps {
  match: MatchListItem;
  onScore: (matchId: number, cupId: number) => void;
}
