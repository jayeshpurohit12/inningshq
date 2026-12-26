import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AlertTriangle,
  ArrowLeft,
  BatteryCharging,
  BatteryLow,
  BatteryMedium,
  ChevronDown,
  Settings,
  Wifi,
  WifiOff,
} from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import type { StreamState, StreamTelemetry } from '../types';
import {
  formatBitrateMbps,
  getNetworkLabel,
  getThermalSeverity,
  getThermalWarningText,
} from '../utils/format';
import LiveDurationText from './LiveDurationText';

interface StreamStatusHudProps {
  streamState: StreamState;
  telemetry: StreamTelemetry;
  presetLabel: string;
  insetTop: number;
  insetLeft: number;
  insetRight: number;
  onBack: () => void;
  onOpenSetup: () => void;
}

/**
 * Notch-safe, local-only broadcast HUD styled with frosted indigo glass pills.
 * NEVER rendered into the WebView or burned into the outgoing YouTube stream.
 */
export const StreamStatusHud = memo(
  ({
    streamState,
    telemetry,
    presetLabel,
    insetTop,
    insetLeft,
    insetRight,
    onBack,
    onOpenSetup,
  }: StreamStatusHudProps) => {
    const isPaused = streamState === 'paused';
    const isLive =
      streamState === 'live' || streamState === 'reconnecting' || isPaused;
    const thermalSeverity = getThermalSeverity(telemetry.thermalState);
    const thermalMessage = getThermalWarningText(telemetry.thermalState);

    const BatteryIcon = telemetry.isCharging
      ? BatteryCharging
      : telemetry.batteryLevel <= 20
      ? BatteryLow
      : BatteryMedium;

    const batteryColor =
      telemetry.batteryLevel <= 20 && !telemetry.isCharging
        ? Colors.live
        : telemetry.isCharging
        ? Colors.lime
        : Colors.textInverse;

    const networkColor =
      telemetry.networkHealth === 'offline' ||
      telemetry.networkHealth === 'poor'
        ? Colors.live
        : telemetry.networkHealth === 'fair'
        ? Colors.warning
        : Colors.lime;

    const NetworkIcon = telemetry.networkHealth === 'offline' ? WifiOff : Wifi;

    const containerStyle = useMemo(
      () => [
        styles.container,
        {
          top: Math.max(insetTop + scale(6), scale(10)),
          left: Math.max(insetLeft + scale(10), scale(14)),
          right: Math.max(insetRight + scale(10), scale(14)),
        },
      ],
      [insetLeft, insetRight, insetTop],
    );

    return (
      <View pointerEvents="box-none" style={containerStyle}>
        <View style={styles.topBar}>
          <View style={styles.leftGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close broadcaster"
              hitSlop={10}
              onPress={onBack}
              style={({ pressed }) => [
                styles.iconBtn,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft
                size={scale(16)}
                color={Colors.textInverse}
                strokeWidth={2.4}
              />
            </Pressable>

            <View
              style={[
                styles.statusBadge,
                isPaused
                  ? styles.statusPaused
                  : isLive
                  ? styles.statusLive
                  : styles.statusStandby,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isPaused
                      ? Colors.textInverse
                      : isLive
                      ? Colors.textInverse
                      : Colors.lime,
                  },
                ]}
              />
              {streamState === 'reconnecting' ? (
                <Text style={styles.statusText}>RECONNECTING</Text>
              ) : isLive ? (
                <LiveDurationText
                  active={isLive}
                  paused={isPaused}
                  style={styles.statusText}
                />
              ) : (
                <Text style={styles.statusText}>
                  {streamState === 'connecting' ? 'CONNECTING' : 'READY'}
                </Text>
              )}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change video quality"
              disabled={isLive}
              onPress={onOpenSetup}
              style={({ pressed }) => [
                styles.pill,
                !isLive && styles.presetPillInteractive,
                pressed && !isLive && styles.pressed,
              ]}
            >
              <Text style={styles.pillText}>{presetLabel}</Text>
              {!isLive ? (
                <ChevronDown size={scale(12)} color={Colors.whiteAlpha70} />
              ) : null}
            </Pressable>
          </View>

          <View style={styles.rightGroup}>
            {isLive ? (
              <View style={styles.pill}>
                <Text style={styles.pillText}>
                  {formatBitrateMbps(telemetry.bitrateBps)} ·{' '}
                  {Math.round(telemetry.fps)} fps
                </Text>
              </View>
            ) : null}

            <View style={styles.pill}>
              <NetworkIcon size={scale(12)} color={networkColor} />
              <Text style={[styles.pillText, { color: networkColor }]}>
                {getNetworkLabel(telemetry.networkHealth)}
              </Text>
            </View>

            <View style={styles.pill}>
              <BatteryIcon size={scale(13)} color={batteryColor} />
              <Text style={styles.pillText}>
                {Math.max(0, Math.round(telemetry.batteryLevel))}%
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open stream setup"
              hitSlop={10}
              onPress={onOpenSetup}
              style={({ pressed }) => [
                styles.iconBtn,
                pressed && styles.pressed,
              ]}
            >
              <Settings size={scale(15)} color={Colors.lime} />
            </Pressable>
          </View>
        </View>

        {thermalMessage ? (
          <View
            testID="thermal-warning-banner"
            style={[
              styles.thermalBanner,
              thermalSeverity === 'critical'
                ? styles.thermalCritical
                : styles.thermalWarn,
            ]}
          >
            <AlertTriangle size={scale(13)} color={Colors.textInverse} />
            <Text style={styles.thermalText} numberOfLines={2}>
              {thermalMessage}
            </Text>
          </View>
        ) : null}
      </View>
    );
  },
);

const GLASS_BG = 'rgba(18, 10, 47, 0.72)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.14)';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    gap: scale(8),
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(7),
    flexShrink: 1,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  iconBtn: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: GLASS_BG,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: GLASS_BORDER,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(11),
    paddingVertical: scale(6.5),
    borderRadius: 999,
  },
  statusLive: {
    backgroundColor: Colors.live,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  statusPaused: {
    backgroundColor: Colors.warning,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  statusStandby: {
    backgroundColor: GLASS_BG,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
  },
  statusDot: {
    width: scale(7),
    height: scale(7),
    borderRadius: scale(4),
  },
  statusText: {
    color: Colors.textInverse,
    fontSize: scale(10.5),
    fontWeight: '900',
    letterSpacing: 0.7,
    fontVariant: ['tabular-nums'],
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingHorizontal: scale(9),
    paddingVertical: scale(5.5),
    borderRadius: 999,
    backgroundColor: GLASS_BG,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
  },
  presetPillInteractive: {
    paddingRight: scale(7),
  },
  pillText: {
    color: Colors.textInverse,
    fontSize: scale(10),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  thermalBanner: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: scale(5.5),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  thermalWarn: {
    backgroundColor: Colors.warning,
  },
  thermalCritical: {
    backgroundColor: Colors.live,
  },
  thermalText: {
    color: Colors.textInverse,
    fontSize: scale(10.5),
    fontWeight: '800',
  },
});

export default StreamStatusHud;
