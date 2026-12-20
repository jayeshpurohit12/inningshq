import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AlertCircle } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';

import styles from './styles';
import type { ErrorStateProps } from './interfaces';

export const ErrorState = memo(
  ({
    title = 'Something went wrong',
    message,
    retryLabel = 'Try Again',
    onRetry,
  }: ErrorStateProps) => (
    <View style={styles.wrap}>
      <AlertCircle size={scale(34)} color={Colors.wicket} strokeWidth={2} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
          onPress={onRetry}
          style={({ pressed }) => [
            styles.retryBtn,
            pressed && styles.retryBtnPressed,
          ]}
        >
          <Text style={styles.retryText}>{retryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  ),
);

export default ErrorState;
