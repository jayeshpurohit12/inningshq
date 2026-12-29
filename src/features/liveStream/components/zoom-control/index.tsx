import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { Minus, Plus } from 'lucide-react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';
import { MAX_ZOOM_LEVEL, MIN_ZOOM_LEVEL, ZOOM_STEP } from '../../constants';

import type { ZoomControlProps } from './interfaces';
import styles from './styles';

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

export default ZoomControl;
