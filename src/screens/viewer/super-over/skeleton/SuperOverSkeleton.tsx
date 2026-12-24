import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const SuperOverSkeleton = memo(() => (
  <SkeletonPlaceholder
    backgroundColor={Colors.border}
    highlightColor={Colors.surface}
    borderRadius={scale(12)}
  >
    <SkeletonPlaceholder.Item padding={scale(16)}>
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(156)}
        borderRadius={scale(16)}
        marginBottom={verticalScale(14)}
      />
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(210)}
        borderRadius={scale(16)}
        marginBottom={verticalScale(18)}
      />
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(48)}
        borderRadius={scale(14)}
      />
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default SuperOverSkeleton;
