import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const TournamentCompleteSkeleton = memo(() => (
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
      {/* Champions Hero */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(196)}
        borderRadius={scale(22)}
        marginBottom={verticalScale(14)}
      />

      {/* Award Cards */}
      {[0, 1, 2, 3].map(i => (
        <SkeletonPlaceholder.Item
          key={i}
          width="100%"
          height={verticalScale(82)}
          borderRadius={scale(16)}
          marginBottom={verticalScale(12)}
        />
      ))}
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default TournamentCompleteSkeleton;
