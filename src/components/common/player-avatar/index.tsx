import React, { memo, useMemo, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { TeamPalettes } from '../../../constants/Colors';
import { teamInitials } from '../../../utils/cricket';
import { resolveImageUri } from '../../../utils/media';

import styles from './styles';
import type { PlayerAvatarProps, PlayerAvatarRing } from './interfaces';

const RING_STYLE_MAP: Record<PlayerAvatarRing, object> = {
  none: styles.ringNone,
  subtle: styles.ringSubtle,
  lime: styles.ringLime,
  indigo: styles.ringIndigo,
  warning: styles.ringWarning,
};

export const PlayerAvatar = memo(
  ({
    name,
    imageUri,
    size = 48,
    height,
    shape = 'circle',
    seed = 0,
    ring = 'none',
    badge,
  }: PlayerAvatarProps) => {
    const resolvedUri = useMemo(() => resolveImageUri(imageUri), [imageUri]);
    const [failedUri, setFailedUri] = useState<string | null>(null);

    const palette = useMemo(() => {
      const hash =
        seed || Array.from(name).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
      return TeamPalettes[Math.abs(hash) % TeamPalettes.length];
    }, [name, seed]);

    const initials = useMemo(() => teamInitials(name || 'PL'), [name]);
    const showImage = Boolean(resolvedUri && failedUri !== resolvedUri);

    const roundedWidth = Math.round(size);
    const roundedHeight = Math.round(height ?? size);
    const radius =
      shape === 'rounded'
        ? Math.round(Math.min(roundedWidth, roundedHeight) * 0.22)
        : Math.min(roundedWidth, roundedHeight) / 2;

    const rootStyle = useMemo(
      () => [styles.root, { width: roundedWidth, height: roundedHeight }],
      [roundedWidth, roundedHeight],
    );

    const frameStyle = useMemo(
      () => [
        styles.frame,
        RING_STYLE_MAP[ring],
        {
          width: roundedWidth,
          height: roundedHeight,
          borderRadius: radius,
          backgroundColor: palette.bg,
        },
      ],
      [ring, roundedWidth, roundedHeight, radius, palette.bg],
    );

    const textStyle = useMemo(
      () => [
        styles.initials,
        {
          fontSize: Math.round(
            Math.min(roundedWidth, roundedHeight) *
            (initials.length > 2 ? 0.29 : 0.34),
          ),
        },
      ],
      [roundedWidth, roundedHeight, initials.length],
    );

    return (
      <View style={rootStyle}>
        <View style={frameStyle}>
          {showImage && resolvedUri ? (
            <Image
              source={{ uri: resolvedUri }}
              onError={() => setFailedUri(resolvedUri)}
              fadeDuration={0}
              accessible={false}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <Text style={textStyle}>{initials}</Text>
          )}
        </View>
        {badge ? <View style={styles.badgeWrap}>{badge}</View> : null}
      </View>
    );
  },
);

export default PlayerAvatar;
