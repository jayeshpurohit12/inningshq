import React, { memo } from 'react';
import { Text, View } from 'react-native';
import styles, { bgStyles, textStyles } from './styles';
import type { StatusPillProps } from './interfaces';

export const StatusPill = memo(
  ({ label, tone = 'lime', style }: StatusPillProps) => (
    <View style={[styles.pill, bgStyles[tone], style]}>
      <Text style={[styles.text, textStyles[tone]]}>{label}</Text>
    </View>
  ),
);

export default StatusPill;
