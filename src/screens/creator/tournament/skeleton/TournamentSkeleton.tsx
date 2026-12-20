import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const TournamentSkeleton = memo(() => (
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
      {/* Hero Card */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(188)}
        borderRadius={scale(20)}
        marginBottom={verticalScale(12)}
      />

      {/* Quick Actions */}
      <SkeletonPlaceholder.Item
        flexDirection="row"
        justifyContent="space-between"
        marginBottom={verticalScale(12)}
      >
        {[0, 1, 2, 3].map(i => (
          <SkeletonPlaceholder.Item
            key={i}
            width="23%"
            height={verticalScale(72)}
            borderRadius={scale(14)}
          />
        ))}
      </SkeletonPlaceholder.Item>

      {/* Segmented Tabs */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(42)}
        borderRadius={scale(13)}
        marginBottom={verticalScale(12)}
      />

      {/* Points Table Card */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(220)}
        borderRadius={scale(18)}
      />
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default TournamentSkeleton;
