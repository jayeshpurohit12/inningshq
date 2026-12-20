import React, { memo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

const TeamsSkeleton = memo(() => (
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
      {/* Team Selector Avatars */}
      <SkeletonPlaceholder.Item
        flexDirection="row"
        marginBottom={verticalScale(16)}
      >
        {[0, 1, 2, 3].map(i => (
          <SkeletonPlaceholder.Item
            key={i}
            alignItems="center"
            marginRight={scale(14)}
          >
            <SkeletonPlaceholder.Item
              width={scale(54)}
              height={scale(54)}
              borderRadius={scale(27)}
              marginBottom={verticalScale(6)}
            />
            <SkeletonPlaceholder.Item
              width={scale(48)}
              height={verticalScale(10)}
            />
          </SkeletonPlaceholder.Item>
        ))}
      </SkeletonPlaceholder.Item>

      {/* Squad Rows */}
      {[0, 1, 2, 3, 4, 5].map(i => (
        <SkeletonPlaceholder.Item
          key={i}
          flexDirection="row"
          alignItems="center"
          marginBottom={verticalScale(12)}
        >
          <SkeletonPlaceholder.Item
            width={scale(40)}
            height={scale(40)}
            borderRadius={scale(20)}
            marginRight={scale(12)}
          />
          <SkeletonPlaceholder.Item flex={1}>
            <SkeletonPlaceholder.Item
              width="58%"
              height={verticalScale(13)}
              marginBottom={verticalScale(5)}
            />
            <SkeletonPlaceholder.Item width="36%" height={verticalScale(10)} />
          </SkeletonPlaceholder.Item>
          <SkeletonPlaceholder.Item
            width={scale(54)}
            height={verticalScale(22)}
            borderRadius={999}
          />
        </SkeletonPlaceholder.Item>
      ))}
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
));

export default TeamsSkeleton;
