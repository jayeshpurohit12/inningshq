import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Radio } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { shareMatchOverlay } from '../../../utils/overlay';

interface OverlayShareButtonProps {
  matchId: number;
  label?: string;
  variant?: 'dark' | 'light' | 'tab';
}

export const OverlayShareButton: React.FC<OverlayShareButtonProps> = ({
  matchId,
  label,
  variant = 'light',
}) => {
  const isDark = variant === 'dark';
  const isTab = variant === 'tab';
  const iconColor = isDark ? Colors.lime : Colors.indigo;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Share overlay URL for Match #${matchId}`}
      hitSlop={6}
      onPress={() => {
        shareMatchOverlay(matchId, label);
      }}
      style={({ pressed }) => [
        styles.base,
        isDark ? styles.dark : isTab ? styles.tab : styles.light,
        pressed && styles.pressed,
      ]}
    >
      <Radio size={scale(13)} color={iconColor} strokeWidth={2.3} />
      <Text
        style={[styles.text, isDark ? styles.textDark : styles.textLight]}
        numberOfLines={1}
      >
        #{matchId} · Overlay
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(7),
    borderRadius: scale(10),
  },
  dark: {
    backgroundColor: Colors.whiteAlpha08,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
  },
  light: {
    backgroundColor: Colors.indigoTint,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tab: {
    backgroundColor: Colors.indigoTint,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    paddingVertical: verticalScale(8),
  },
  pressed: {
    opacity: 0.72,
  },
  text: {
    fontSize: scale(11.5),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  textDark: {
    color: Colors.lime,
  },
  textLight: {
    color: Colors.indigo,
  },
});

export default OverlayShareButton;
