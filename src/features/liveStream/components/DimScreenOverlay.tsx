import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LockOpen, Moon } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import LiveDurationText from './LiveDurationText';

interface DimScreenOverlayProps {
  visible: boolean;
  isLive: boolean;
  onUnlock: () => void;
}

/**
 * Tripod Battery Saver / Dim Lock overlay.
 * Drops OLED power draw and prevents accidental taps while the stream runs.
 */
export const DimScreenOverlay = memo(
  ({ visible, isLive, onUnlock }: DimScreenOverlayProps) => {
    if (!visible) return null;

    return (
      <Pressable
        testID="dim-screen-overlay"
        accessibilityRole="button"
        accessibilityLabel="Unlock dimmed screen"
        onLongPress={onUnlock}
        delayLongPress={600}
        style={styles.overlay}
      >
        <View style={styles.content}>
          <Moon size={scale(28)} color={Colors.whiteAlpha60} />
          {isLive ? (
            <LiveDurationText active={isLive} style={styles.title} />
          ) : (
            <Text style={styles.title}>Battery Saver Lock</Text>
          )}
          <View style={styles.unlockHint}>
            <LockOpen size={scale(13)} color={Colors.whiteAlpha60} />
            <Text style={styles.hintText}>Hold anywhere to unlock screen</Text>
          </View>
        </View>
      </Pressable>
    );
  },
);

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.blackAlpha92,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  content: {
    alignItems: 'center',
    gap: scale(10),
  },
  title: {
    color: Colors.whiteAlpha70,
    fontSize: scale(16),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  unlockHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha08,
  },
  hintText: {
    color: Colors.whiteAlpha60,
    fontSize: scale(11.5),
    fontWeight: '600',
  },
});

export default DimScreenOverlay;
