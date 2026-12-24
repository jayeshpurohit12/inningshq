import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Radio } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { shareMatchOverlay } from '../../../utils/overlay';

interface OverlayShareButtonProps {
  matchId: number;
  label?: string;
  compact?: boolean;
}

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

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    gap: scale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    borderRadius: 999,
    backgroundColor: Colors.limeAlpha14,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
  },
  compact: {
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(4),
  },
  pressed: {
    opacity: 0.72,
  },
  text: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.lime,
    fontVariant: ['tabular-nums'],
  },
});

export default OverlayShareButton;
