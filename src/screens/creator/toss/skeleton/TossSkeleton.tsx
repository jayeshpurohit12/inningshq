import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const TossSkeleton = memo(() => (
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
      {/* Stepper */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(42)}
        borderRadius={scale(14)}
        marginBottom={verticalScale(12)}
      />

      {/* Matchup Hero */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(176)}
        borderRadius={scale(20)}
        marginBottom={verticalScale(12)}
      />

      {/* Toss Winner Cards */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(164)}
        borderRadius={scale(18)}
        marginBottom={verticalScale(12)}
      />

      {/* Decision Toggle */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(98)}
        borderRadius={scale(18)}
      />
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default TossSkeleton;
