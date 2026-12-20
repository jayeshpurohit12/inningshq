import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const WatchLiveSkeleton = memo(() => (
  <SkeletonPlaceholder
    backgroundColor={Colors.border}
    highlightColor={Colors.surface}
    borderRadius={scale(10)}
  >
    <SkeletonPlaceholder.Item paddingBottom={verticalScale(24)}>
      {/* Scoreboard Stage */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(158)}
        borderRadius={0}
      />

      {/* Metrics Strip */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(46)}
        borderRadius={0}
        marginBottom={verticalScale(2)}
      />

      {/* Tabs */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(42)}
        borderRadius={0}
        marginBottom={verticalScale(14)}
      />

      <SkeletonPlaceholder.Item paddingHorizontal={scale(16)}>
        {/* Batting Card */}
        <SkeletonPlaceholder.Item
          width="100%"
          height={verticalScale(138)}
          borderRadius={scale(16)}
          marginBottom={verticalScale(12)}
        />

        {/* Bowling Card */}
        <SkeletonPlaceholder.Item
          width="100%"
          height={verticalScale(96)}
          borderRadius={scale(16)}
          marginBottom={verticalScale(12)}
        />

        {/* Recent Overs */}
        <SkeletonPlaceholder.Item
          width="100%"
          height={verticalScale(76)}
          borderRadius={scale(14)}
        />
      </SkeletonPlaceholder.Item>
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default WatchLiveSkeleton;
