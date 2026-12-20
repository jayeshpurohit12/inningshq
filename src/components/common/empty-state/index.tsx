import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { Trophy } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import PrimaryButton from '../primary-button';

import styles from './styles';
import type { EmptyStateProps } from './interfaces';

export const EmptyState = memo(
  ({ icon, title, subtitle, actionLabel, onAction }: EmptyStateProps) => (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        {typeof icon === 'string' || !icon ? (
          <Trophy size={scale(36)} color={Colors.indigo} strokeWidth={1.8} />
        ) : (
          icon
        )}
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <PrimaryButton
          title={actionLabel}
          onPress={onAction}
          style={styles.btn}
        />
      ) : null}
    </View>
  ),
);

export default EmptyState;
