import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const MatchResultSkeleton = memo(() => (
  <SkeletonPlaceholder
    backgroundColor={Colors.border}
    highlightColor={Colors.surface}
    borderRadius={scale(10)}
  >
    {/* Full-bleed hero */}
    <SkeletonPlaceholder.Item
      width="100%"
      height={verticalScale(196)}
      borderRadius={0}
      marginBottom={verticalScale(2)}
    />
    {/* Tab bar */}
    <SkeletonPlaceholder.Item
      width="100%"
      height={verticalScale(42)}
      borderRadius={0}
      marginBottom={verticalScale(14)}
    />
    <SkeletonPlaceholder.Item paddingHorizontal={scale(16)}>
      {/* POTM Card */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(180)}
        borderRadius={scale(20)}
        marginBottom={verticalScale(14)}
      />
      {/* Award Cards */}
      {[0, 1, 2].map(i => (
        <SkeletonPlaceholder.Item
          key={i}
          width="100%"
          height={verticalScale(78)}
          borderRadius={scale(16)}
          marginBottom={verticalScale(10)}
        />
      ))}
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default MatchResultSkeleton;
