import React from 'react';
import { Pressable, Text } from 'react-native';
import { Radio } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import { shareMatchOverlay } from '../../../utils/overlay';

import type { OverlayShareButtonProps } from './interfaces';
import styles from './styles';

export const OverlayShareButton: React.FC<OverlayShareButtonProps> = ({
  matchId,
  label,
  compact = false,
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`Share overlay URL for Match #${matchId}`}
    hitSlop={8}
    onPress={() => {
      shareMatchOverlay(matchId, label);
    }}
    style={({ pressed }) => [
      styles.base,
      compact && styles.compact,
      pressed && styles.pressed,
    ]}
  >
    <Radio size={scale(12)} color={Colors.lime} strokeWidth={2.4} />
    <Text style={styles.text} numberOfLines={1}>
      {compact ? `#${matchId}` : `#${matchId} · Overlay`}
    </Text>
  </Pressable>
);

export default OverlayShareButton;
