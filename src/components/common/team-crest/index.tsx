import React, { memo, useMemo } from 'react';
import { Image, View } from 'react-native';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { Colors, TeamPalettes } from '../../../constants/Colors';
import { teamInitials } from '../../../utils/cricket';

import styles from './styles';
import type { TeamCrestProps } from './interfaces';

function resolveImageUri(uri: string | null | undefined): string | null {
  if (!uri) return null;
  if (/^(https?:\/\/|file:\/\/|content:\/\/|ph:\/\/)/i.test(uri)) return uri;
  if (uri.startsWith('/')) return `file://${uri}`;
  return null;
}

export const TeamCrest = memo(
  ({ name, size = 44, seed = 0, imageUri }: TeamCrestProps) => {
    const palette = useMemo(() => {
      const hash =
        seed || Array.from(name).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
      return TeamPalettes[Math.abs(hash) % TeamPalettes.length];
    }, [name, seed]);

    const label = useMemo(() => teamInitials(name || 'CR'), [name]);
    const resolvedUri = resolveImageUri(imageUri);

    if (resolvedUri) {
      return (
        <View
          style={[
            styles.wrap,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          <Image
            source={{ uri: resolvedUri }}
            style={[
              styles.image,
              { width: size, height: size, borderRadius: size / 2 },
            ]}
            resizeMode="cover"
          />
        </View>
      );
    }

    return (
      <View style={[styles.wrap, { width: size, height: size }]}>
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path
            d="M32 4 L56 13 V31 C56 45 45 55 32 60 C19 55 8 45 8 31 V13 Z"
            fill={palette.bg}
            stroke={palette.accent}
            strokeWidth={3}
          />
          <SvgText
            x="32"
            y="39"
            textAnchor="middle"
            fill={Colors.textInverse}
            fontSize={label.length > 2 ? '16' : '20'}
            fontWeight="900"
          >
            {label}
          </SvgText>
        </Svg>
      </View>
    );
  },
);

export default TeamCrest;
