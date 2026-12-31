import type React from 'react';

export type PlayerAvatarRing = 'none' | 'subtle' | 'lime' | 'indigo' | 'warning';
export type PlayerAvatarShape = 'circle' | 'rounded';

export interface PlayerAvatarProps {
  name: string;
  imageUri?: string | null;
  size?: number;
  height?: number;
  shape?: PlayerAvatarShape;
  seed?: number;
  ring?: PlayerAvatarRing;
  badge?: React.ReactNode;
}
