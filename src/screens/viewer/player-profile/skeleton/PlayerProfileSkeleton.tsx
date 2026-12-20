import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const PlayerProfileSkeleton = memo(() => (
  <SkeletonPlaceholder
    backgroundColor={Colors.border}
    highlightColor={Colors.surface}
    borderRadius={scale(12)}
  >
    <SkeletonPlaceholder.Item
      paddingHorizontal={scale(16)}
      paddingTop={verticalScale(14)}
      paddingBottom={verticalScale(32)}
    >
      {/* Dark Hero Card Skeleton */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(164)}
        borderRadius={scale(20)}
        marginBottom={verticalScale(12)}
      />

      {/* Batting & Bowling Cards */}
      {[0, 1].map(i => (
        <SkeletonPlaceholder.Item
          key={i}
          width="100%"
          height={verticalScale(156)}
          borderRadius={scale(18)}
          marginBottom={verticalScale(12)}
        />
      ))}

      {/* Fielding & MVP Cards */}
      {[0, 1].map(i => (
        <SkeletonPlaceholder.Item
          key={`sm-${i}`}
          width="100%"
          height={verticalScale(106)}
          borderRadius={scale(18)}
          marginBottom={verticalScale(12)}
        />
      ))}
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default PlayerProfileSkeleton;
