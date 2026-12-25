import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { Minus, Plus } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import { MAX_ZOOM_LEVEL, MIN_ZOOM_LEVEL, ZOOM_STEP } from '../constants';

interface ZoomControlProps {
  zoomLevel: number;
  onZoomChange: (level: number) => void;
}

/**
 * Compact frosted zoom bar with fine slider + tap buttons for tripod control.
 */
export const ZoomControl = memo(
  ({ zoomLevel, onZoomChange }: ZoomControlProps) => {
    const canZoomOut = zoomLevel > MIN_ZOOM_LEVEL;
    const canZoomIn = zoomLevel < MAX_ZOOM_LEVEL;

    return (
      <View style={styles.container}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zoom out"
          hitSlop={8}
          disabled={!canZoomOut}
          onPress={() => onZoomChange(zoomLevel - ZOOM_STEP)}
          style={({ pressed }) => [
            styles.btn,
            !canZoomOut && styles.disabled,
            pressed && canZoomOut && styles.pressed,
          ]}
        >
          <Minus
            size={scale(12)}
            color={Colors.textInverse}
            strokeWidth={2.5}
          />
        </Pressable>

        <Slider
          testID="zoom-slider"
          style={styles.slider}
          minimumValue={MIN_ZOOM_LEVEL}
          maximumValue={MAX_ZOOM_LEVEL}
          step={0.1}
          value={zoomLevel}
          minimumTrackTintColor={Colors.lime}
          maximumTrackTintColor={Colors.whiteAlpha60}
          thumbTintColor={Colors.lime}
          onValueChange={onZoomChange}
        />

        <Text style={styles.label}>{zoomLevel.toFixed(1)}×</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zoom in"
          hitSlop={8}
          disabled={!canZoomIn}
          onPress={() => onZoomChange(zoomLevel + ZOOM_STEP)}
          style={({ pressed }) => [
            styles.btn,
            !canZoomIn && styles.disabled,
            pressed && canZoomIn && styles.pressed,
          ]}
        >
          <Plus size={scale(12)} color={Colors.textInverse} strokeWidth={2.5} />
        </Pressable>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(7),
    paddingVertical: scale(4),
    borderRadius: 999,
    backgroundColor: 'rgba(18, 10, 47, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  slider: {
    width: scale(86),
    height: scale(22),
  },
  btn: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(12),
    backgroundColor: Colors.whiteAlpha08,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.32,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.92 }],
  },
  label: {
    minWidth: scale(30),
    textAlign: 'center',
    color: Colors.lime,
    fontSize: scale(10),
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
});

export default ZoomControl;
