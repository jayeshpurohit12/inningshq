import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';

import styles from './styles';
import type { HeaderProps } from './interfaces';

export const Header = memo(
  ({ title, subtitle, onBack, right, showBrand = true }: HeaderProps) => {
    const insets = useSafeAreaInsets();
    return (
      <View
        style={[styles.container, { paddingTop: Math.max(insets.top, 12) }]}
      >
        <View style={styles.row}>
          <View style={styles.side}>
            {onBack ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                hitSlop={10}
                onPress={onBack}
                style={({ pressed }) => [
                  styles.iconBtn,
                  pressed && styles.pressed,
                ]}
              >
                <ChevronLeft
                  size={scale(22)}
                  color={Colors.textInverse}
                  strokeWidth={2.4}
                />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.center}>
            {showBrand ? (
              <View style={styles.brandRow}>
                <Text style={styles.brandSlash}>{'///'}</Text>
                <Text style={styles.brandText}>INNINGS HQ</Text>
              </View>
            ) : null}
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          <View style={[styles.side, styles.rightSide]}>{right}</View>
        </View>
      </View>
    );
  },
);

export default Header;
