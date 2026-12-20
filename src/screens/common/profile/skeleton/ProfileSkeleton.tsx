import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const ProfileSkeleton = memo(() => (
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
      {/* Identity Hero Card */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(158)}
        borderRadius={scale(22)}
        marginBottom={verticalScale(14)}
      />

      {/* Experience / Section */}
      <SkeletonPlaceholder.Item
        width={scale(90)}
        height={verticalScale(12)}
        marginBottom={verticalScale(8)}
      />
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(86)}
        borderRadius={scale(18)}
        marginBottom={verticalScale(14)}
      />

      {/* Tournaments / Rows Card */}
      <SkeletonPlaceholder.Item
        width={scale(120)}
        height={verticalScale(12)}
        marginBottom={verticalScale(8)}
      />
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(140)}
        borderRadius={scale(18)}
        marginBottom={verticalScale(14)}
      />

      {/* Account Rows Card */}
      <SkeletonPlaceholder.Item
        width={scale(76)}
        height={verticalScale(12)}
        marginBottom={verticalScale(8)}
      />
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(156)}
        borderRadius={scale(18)}
      />
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default ProfileSkeleton;
