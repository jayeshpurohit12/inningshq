import type React from 'react';

export interface ScreenTopBarAction {
  icon: React.ReactNode;
  accessibilityLabel: string;
  onPress: () => void;
}

export interface ScreenTopBarProps {
  title: string;
  eyebrow?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  rightAction?: ScreenTopBarAction;
}
