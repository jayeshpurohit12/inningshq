import type React from 'react';

export interface RailIconButtonProps {
  label: string;
  active?: boolean;
  danger?: boolean;
  onPress: () => void;
  children: React.ReactNode;
}

export interface StreamControlsBarProps {
  isLive: boolean;
  isPaused: boolean;
  isMuted: boolean;
  overlayVisible: boolean;
  isDimmed: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onSwitchCamera: () => void;
  onToggleOverlay: () => void;
  onReloadOverlay: () => void;
  onToggleDimLock: () => void;
}

export interface GoLiveShutterButtonProps {
  isLive: boolean;
  isBusy: boolean;
  onGoLive: () => void;
  onRequestStop: () => void;
}
