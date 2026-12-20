import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import styles from './styles';
import type { GradientSurfaceProps } from './interfaces';

export const GradientSurface = memo(
  ({
    colors,
    children,
    style,
    contentStyle,
    onPress,
    accessibilityLabel,
  }: GradientSurfaceProps) => {
    const inner = (
      <>
        <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
        <View style={[styles.inner, contentStyle]}>{children}</View>
      </>
    );

    if (onPress) {
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          onPress={onPress}
          style={({ pressed }) => [
            styles.outer,
            style,
            pressed && styles.pressed,
          ]}
        >
          {inner}
        </Pressable>
      );
    }

    return <View style={[styles.outer, style]}>{inner}</View>;
  },
);

export default GradientSurface;
