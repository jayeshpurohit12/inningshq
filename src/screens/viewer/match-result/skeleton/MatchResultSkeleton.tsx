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
    <SkeletonPlaceholder.Item
      paddingHorizontal={scale(16)}
      paddingTop={verticalScale(14)}
      paddingBottom={verticalScale(24)}
    >
      {/* Result Header Card */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(150)}
        borderRadius={scale(18)}
        marginBottom={verticalScale(14)}
      />

      {/* MVP Banner */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(112)}
        borderRadius={scale(18)}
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
