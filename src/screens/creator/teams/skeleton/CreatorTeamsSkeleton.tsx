import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const CreatorTeamsSkeleton = memo(() => (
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
      {/* Tournament Pills */}
      <SkeletonPlaceholder.Item
        flexDirection="row"
        marginBottom={verticalScale(14)}
      >
        <SkeletonPlaceholder.Item
          width={scale(108)}
          height={verticalScale(32)}
          borderRadius={999}
          marginRight={scale(8)}
        />
        <SkeletonPlaceholder.Item
          width={scale(124)}
          height={verticalScale(32)}
          borderRadius={999}
        />
      </SkeletonPlaceholder.Item>

      {/* Team Cards */}
      {[0, 1, 2, 3].map(i => (
        <SkeletonPlaceholder.Item
          key={i}
          flexDirection="row"
          alignItems="center"
          marginBottom={verticalScale(12)}
        >
          <SkeletonPlaceholder.Item
            width={scale(46)}
            height={scale(46)}
            borderRadius={scale(23)}
            marginRight={scale(12)}
          />
          <SkeletonPlaceholder.Item flex={1}>
            <SkeletonPlaceholder.Item
              width="62%"
              height={verticalScale(14)}
              marginBottom={verticalScale(6)}
            />
            <SkeletonPlaceholder.Item width="42%" height={verticalScale(11)} />
          </SkeletonPlaceholder.Item>
          <SkeletonPlaceholder.Item
            width={scale(42)}
            height={verticalScale(24)}
            borderRadius={999}
          />
        </SkeletonPlaceholder.Item>
      ))}
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default CreatorTeamsSkeleton;
