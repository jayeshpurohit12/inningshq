import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import TeamCrest from '../../common/team-crest';

import styles from './styles';
import type { PlayerPickerRowProps } from './interfaces';

export const PlayerPickerRow = memo(
  ({
    label,
    value,
    subtitle,
    placeholder = 'Select',
    onPress,
    avatarName,
  }: PlayerPickerRowProps) => (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        {avatarName ? <TeamCrest name={avatarName} size={34} /> : null}
        <View style={styles.textCol}>
          <Text
            style={[styles.value, !value && styles.placeholder]}
            numberOfLines={1}
          >
            {value || placeholder}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <ChevronDown
          size={scale(18)}
          color={Colors.textSecondary}
          strokeWidth={2.2}
        />
      </Pressable>
    </View>
  ),
);

export default PlayerPickerRow;
