import type { SelectOption } from '../components/common/select-modal';
import type { BallType, PlayoffFormat } from '../types/api';

/** Maximum players allowed per team squad (matches backend MAX_SQUAD_SIZE). */
export const MAX_SQUAD_SIZE = 16;

export const OVERS_OPTIONS: SelectOption<number>[] = [
  1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 50,
].map(n => ({ label: `${n} ${n === 1 ? 'over' : 'overs'}`, value: n }));

export const SIZE_OPTIONS: SelectOption<number>[] = Array.from(
  { length: MAX_SQUAD_SIZE - 1 },
  (_, idx) => {
    const n = idx + 2;
    return { label: `${n} players / team`, value: n };
  },
);

export const BALL_OPTIONS: SelectOption<BallType>[] = [
  { label: 'Tennis Ball', value: 'tennis' },
  { label: 'Leather Ball', value: 'leather' },
];

export const POINTS_OPTIONS: SelectOption<number>[] = [
  { label: '2 pts', value: 2 },
  { label: '3 pts', value: 3 },
  { label: '4 pts', value: 4 },
];

export const PLAYOFF_FORMAT_OPTIONS: SelectOption<PlayoffFormat>[] = [
  { label: 'Top 4 (1v3 · 2v4)', value: 'top4' },
  { label: 'Top 3 (1 Bye · 2v3)', value: 'top3' },
  { label: 'Standard (1v4 · 2v3)', value: 'standard' },
  { label: 'Custom Pairings', value: 'custom' },
];

export function getEffectiveOvers(
  match?: { overs?: number | null } | null,
  cup?: { overs?: number | null } | null,
): number {
  return match?.overs ?? cup?.overs ?? 0;
}

export function hasTournamentStarted(
  fixtures?: ReadonlyArray<{ status: string }> | null,
): boolean {
  return Boolean(
    fixtures?.some(f => f.status === 'live' || f.status === 'finished'),
  );
}

export function isTournamentFinished(
  cup?: {
    isFinished?: boolean;
    champion?: number;
    fixtures?: ReadonlyArray<{ stage: string; status: string }>;
  } | null,
): boolean {
  if (!cup) return false;
  if (cup.isFinished) return true;
  if (cup.champion !== undefined && cup.champion !== null) return true;
  return Boolean(
    cup.fixtures?.some(f => f.stage === 'final' && f.status === 'finished'),
  );
}
