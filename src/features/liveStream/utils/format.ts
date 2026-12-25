import type { NetworkHealth, ThermalState } from '../types';

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

export function formatBitrateMbps(bps: number): string {
  if (!Number.isFinite(bps) || bps <= 0) return '0.0 Mbps';
  return `${(bps / 1_000_000).toFixed(1)} Mbps`;
}

export function getThermalSeverity(
  state: ThermalState,
): 'ok' | 'warn' | 'critical' {
  switch (state) {
    case 'moderate':
    case 'serious':
      return 'warn';
    case 'critical':
    case 'shutdown':
      return 'critical';
    default:
      return 'ok';
  }
}

export function getThermalWarningText(state: ThermalState): string | null {
  switch (state) {
    case 'moderate':
      return 'Device warming up — bitrate auto-reduced to stay cool.';
    case 'serious':
      return 'High temperature — bitrate lowered. Shade the phone or use Dim Lock.';
    case 'critical':
    case 'shutdown':
      return 'Overheating risk — cool down the device immediately to avoid OS cutoff.';
    default:
      return null;
  }
}

export function getNetworkLabel(health: NetworkHealth): string {
  switch (health) {
    case 'excellent':
      return 'Strong';
    case 'good':
      return 'Good';
    case 'fair':
      return 'Unstable';
    case 'poor':
      return 'Weak';
    case 'offline':
      return 'Offline';
  }
}
