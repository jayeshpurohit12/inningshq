import React, { memo, useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

import styles from './styles';
import type { ScreenTopBarProps } from './interfaces';

export const ScreenTopBar = memo(
  ({ title, eyebrow, onBack, right, rightAction }: ScreenTopBarProps) => {
    const insets = useSafeAreaInsets();
    const paddingStyle = useMemo(
      () => ({
        paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(14)),
      }),
      [insets.top],
    );

    return (
      <View style={[styles.topBar, paddingStyle]}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            onPress={onBack}
            style={({ pressed }) => [
              styles.iconBtn,
              pressed && styles.iconBtnPressed,
            ]}
          >
            <ArrowLeft
              size={scale(18)}
              color={Colors.indigo}
              strokeWidth={2.2}
            />
          </Pressable>
        ) : null}
        <View style={styles.headerText}>
          {eyebrow ? (
            <Text style={styles.headerEyebrow} numberOfLines={1}>
              {eyebrow}
            </Text>
          ) : null}
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
        </View>
        {rightAction ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={rightAction.accessibilityLabel}
            hitSlop={8}
            onPress={rightAction.onPress}
            style={({ pressed }) => [
              styles.iconBtn,
              pressed && styles.iconBtnPressed,
            ]}
          >
            {rightAction.icon}
          </Pressable>
        ) : (
          right ?? null
        )}
      </View>
    );
  },
);

export default ScreenTopBar;
