import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LockOpen, Moon } from 'lucide-react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';
import LiveDurationText from '../live-duration-text';

import type { DimScreenOverlayProps } from './interfaces';
import styles from './styles';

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

export default DimScreenOverlay;
