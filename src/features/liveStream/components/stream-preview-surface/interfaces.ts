import type { ViewStyle } from 'react-native';

export interface NativePreviewProps {
  style?: ViewStyle;
}

export interface StreamPreviewSurfaceProps {
  overlayUrl: string | null;
  zoomLevel: number;
  showGuides?: boolean;
  onZoomChange: (level: number) => void;
}
