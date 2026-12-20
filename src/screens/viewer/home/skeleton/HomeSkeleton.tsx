import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const HomeSkeleton = memo(() => (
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
      {/* Greeting */}
      <SkeletonPlaceholder.Item
        width={scale(160)}
        height={verticalScale(22)}
        marginBottom={verticalScale(6)}
      />
      <SkeletonPlaceholder.Item
        width={scale(220)}
        height={verticalScale(13)}
        marginBottom={verticalScale(16)}
      />

      {/* Featured Tournament Hero */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(164)}
        borderRadius={scale(22)}
        marginBottom={verticalScale(14)}
      />

      {/* Your Team Card */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(74)}
        borderRadius={scale(18)}
        marginBottom={verticalScale(18)}
      />

      {/* Live Now Section */}
      <SkeletonPlaceholder.Item
        width={scale(100)}
        height={verticalScale(15)}
        marginBottom={verticalScale(10)}
      />
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(146)}
        borderRadius={scale(18)}
        marginBottom={verticalScale(14)}
      />

      {/* Quick Grid */}
      <SkeletonPlaceholder.Item
        flexDirection="row"
        justifyContent="space-between"
      >
        <SkeletonPlaceholder.Item
          width="48%"
          height={verticalScale(64)}
          borderRadius={scale(16)}
        />
        <SkeletonPlaceholder.Item
          width="48%"
          height={verticalScale(64)}
          borderRadius={scale(16)}
        />
      </SkeletonPlaceholder.Item>
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default HomeSkeleton;
