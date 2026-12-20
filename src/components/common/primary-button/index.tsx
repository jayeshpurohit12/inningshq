import React, { memo } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import Colors from '../../../constants/Colors';

import styles, { textStyles } from './styles';
import type { PrimaryButtonProps } from './interfaces';

export const PrimaryButton = memo(
  ({
    title,
    onPress,
    variant = 'lime',
    loading = false,
    disabled = false,
    style,
  }: PrimaryButtonProps) => {
    const isDisabled = disabled || loading;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        disabled={isDisabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          styles[variant],
          pressed && !isDisabled && styles.pressed,
          isDisabled && styles.disabled,
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator
            color={
              variant === 'lime' || variant === 'outline'
                ? Colors.indigo
                : Colors.textInverse
            }
          />
        ) : (
          <Text style={[styles.text, textStyles[variant]]}>{title}</Text>
        )}
      </Pressable>
    );
  },
);

export default PrimaryButton;
