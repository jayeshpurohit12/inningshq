import React, { memo, useEffect, useState } from 'react';
import { Text } from 'react-native';
import { formatDuration } from '../../utils/format';

import type { LiveDurationTextProps } from './interfaces';

/**
 * Self-contained 1-second timer so broadcasting duration ticks do NOT force
 * GoLiveScreen, StreamStatusHud, StreamControlsBar, or ZoomControl to re-render
 * every second.
 */
export const LiveDurationText = memo(
  ({
    active,
    paused = false,
    prefix = 'LIVE · ',
    style,
  }: LiveDurationTextProps) => {
    const [elapsedSec, setElapsedSec] = useState(0);

    useEffect(() => {
      if (!active) {
        setElapsedSec(0);
        return;
      }
      if (paused) return;
      const id = setInterval(() => {
        setElapsedSec(prev => prev + 1);
      }, 1_000);
      return () => clearInterval(id);
    }, [active, paused]);

    return (
      <Text style={style}>
        {paused ? 'PAUSED · ' : prefix}
        {formatDuration(elapsedSec)}
      </Text>
    );
  },
);

export default LiveDurationText;
