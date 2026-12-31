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
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(240)}
        borderRadius={scale(22)}
        marginBottom={verticalScale(14)}
      />
      <SkeletonPlaceholder.Item
        width="100%"
        height={verticalScale(210)}
        borderRadius={scale(22)}
        marginBottom={verticalScale(18)}
      />
      {[0, 1, 2].map(i => (
        <SkeletonPlaceholder.Item
          key={i}
          width="100%"
          height={verticalScale(128)}
          borderRadius={scale(18)}
          marginBottom={verticalScale(10)}
        />
      ))}
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default TournamentCompleteSkeleton;
