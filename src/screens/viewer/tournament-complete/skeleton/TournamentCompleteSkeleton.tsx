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
      paddingTop={verticalScale(16)}
      paddingBottom={verticalScale(24)}
    >
      {/* Champions Hero */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(204)}
        borderRadius={scale(22)}
        marginBottom={verticalScale(14)}
      />

      {/* MVP Card */}
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(180)}
        borderRadius={scale(20)}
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

export default TournamentCompleteSkeleton;
