import React, { memo } from 'react';
import { View } from 'react-native';
import styles from './styles';
import type { CardProps } from './interfaces';
export const Card = memo(
  ({ children, style, highlighted = false }: CardProps) => (
    <View style={[styles.card, highlighted && styles.highlighted, style]}>
      {children}
    </View>
  ),
);

export default Card;
