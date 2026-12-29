import type { StreamState, StreamTelemetry } from '../../types';

export interface StreamStatusHudProps {
  streamState: StreamState;
  telemetry: StreamTelemetry;
  presetLabel: string;
  insetTop: number;
  insetLeft: number;
  insetRight: number;
  onBack: () => void;
  onOpenSetup: () => void;
}
