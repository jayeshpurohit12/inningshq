import type { VideoPresetId } from '../../types';

export interface StreamKeySheetProps {
  visible: boolean;
  isLive?: boolean;
  hasSavedKey: boolean;
  maskedKey: string;
  keyError: string | null;
  savedWatchUrl?: string;
  watchUrlError?: string | null;
  presetId: VideoPresetId;
  onSelectPreset: (id: VideoPresetId) => void;
  onSaveKey: (rawKey: string) => Promise<boolean>;
  onClearKey: () => Promise<void>;
  onSaveWatchUrl?: (rawUrl: string) => Promise<boolean>;
  onClose: () => void;
}
