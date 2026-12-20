import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const StandingsSkeleton = memo(() => (
  <SkeletonPlaceholder
    backgroundColor={Colors.border}
    highlightColor={Colors.surface}
    borderRadius={scale(10)}
  >
    <SkeletonPlaceholder.Item paddingBottom={verticalScale(24)}>
      {/* Hero Banner */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(116)}
        borderRadius={0}
      />

      {/* Tab Bar */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(42)}
        borderRadius={0}
        marginBottom={verticalScale(14)}
      />

      <SkeletonPlaceholder.Item paddingHorizontal={scale(16)}>
        {/* Points Table Card */}
        <SkeletonPlaceholder.Item
          width="100%"
          height={verticalScale(280)}
          borderRadius={scale(18)}
          marginBottom={verticalScale(12)}
        />

        {/* Teams Shortcut */}
        <SkeletonPlaceholder.Item
          width="100%"
          height={verticalScale(62)}
          borderRadius={scale(14)}
        />
      </SkeletonPlaceholder.Item>
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default StandingsSkeleton;
