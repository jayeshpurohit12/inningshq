import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const LiveScoringSkeleton = memo(() => (
  <SkeletonPlaceholder
    backgroundColor={Colors.border}
    highlightColor={Colors.surface}
    borderRadius={scale(10)}
  >
    <SkeletonPlaceholder.Item
      paddingHorizontal={scale(14)}
      paddingTop={verticalScale(12)}
      paddingBottom={verticalScale(24)}
    >
      {/* Mode Bar */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(44)}
        borderRadius={scale(12)}
        marginBottom={verticalScale(10)}
      />

      {/* Active Players Card */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(142)}
        borderRadius={scale(16)}
        marginBottom={verticalScale(10)}
      />

      {/* Recent Overs Strip */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(72)}
        borderRadius={scale(14)}
        marginBottom={verticalScale(10)}
      />

      {/* Scoring Keypad */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(276)}
        borderRadius={scale(18)}
      />
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default LiveScoringSkeleton;
