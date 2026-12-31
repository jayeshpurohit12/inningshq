import React, { memo, useEffect } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Colors from '../../../constants/Colors';
import styles from './styles';

export interface IProgressBarProps {
  progress: number;
  width?: number | null;
  height?: number;
  color?: string;
  unfilledColor?: string;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  animated?: boolean;
  animationType?: 'timing' | 'spring';
  duration?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const ProgressBar: React.FC<IProgressBarProps> = ({
  progress,
  width = null,
  height = 6,
  color = Colors.indigo,
  unfilledColor = Colors.surfaceMuted,
  borderRadius = 4,
  borderWidth,
  borderColor,
  animated = true,
  animationType = 'timing',
  duration = 250,
  style,
  testID,
}) => {
  const clamped = Number.isFinite(progress)
    ? Math.min(1, Math.max(0, progress))
    : 0;

  const animatedProgress = useSharedValue(clamped);

  useEffect(() => {
    if (!animated) {
      animatedProgress.value = clamped;
      return;
    }

    animatedProgress.value =
      animationType === 'spring'
        ? withSpring(clamped, { damping: 20, stiffness: 180 })
        : withTiming(clamped, {
            duration,
            easing: Easing.out(Easing.cubic),
          });
  }, [clamped, animated, animationType, duration, animatedProgress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${animatedProgress.value * 100}%`,
  }));

  const resolvedBorderWidth =
    borderWidth ?? (borderColor && borderColor !== Colors.transparent ? 1 : 0);

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clamped * 100),
      }}
      style={[
        styles.track,
        {
          width: width ?? '100%',
          height,
          backgroundColor: unfilledColor,
          borderRadius,
          borderWidth: resolvedBorderWidth,
          borderColor: resolvedBorderWidth > 0 ? borderColor : undefined,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: color,
            borderRadius,
          },
          fillStyle,
        ]}
      />
    </View>
  );
};

export default memo(ProgressBar);
