import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const DashboardSkeleton = memo(() => (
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
      {/* Create Tournament Banner */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(116)}
        borderRadius={scale(20)}
        marginBottom={verticalScale(14)}
      />

      {/* Summary Strip */}
      <SkeletonPlaceholder.Item
        flexDirection="row"
        justifyContent="space-between"
        marginBottom={verticalScale(16)}
      >
        {[0, 1, 2].map(i => (
          <SkeletonPlaceholder.Item
            key={i}
            width="31%"
            height={verticalScale(68)}
            borderRadius={scale(14)}
          />
        ))}
      </SkeletonPlaceholder.Item>

      {/* Section Title */}
      <SkeletonPlaceholder.Item
        width={scale(140)}
        height={verticalScale(14)}
        marginBottom={verticalScale(10)}
      />

      {/* Tournament Cards */}
      {[0, 1, 2].map(i => (
        <SkeletonPlaceholder.Item
          key={i}
          width="100%"
          height={verticalScale(88)}
          borderRadius={scale(18)}
          marginBottom={verticalScale(12)}
        />
      ))}
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default DashboardSkeleton;
