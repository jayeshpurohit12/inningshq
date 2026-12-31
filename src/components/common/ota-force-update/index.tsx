import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { AlertCircle, Check, CloudDownload } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import type { OtaUpdateInfo } from '../../../utils/app-updates';
import ProgressBar from '../progress-bar';
import { useOtaForceUpdate } from './hooks';
import { styles } from './styles';

export type OtaForceUpdateStatus = 'downloading' | 'restarting' | 'error';

export interface IOtaForceUpdateSheetProps {
  updateInfo: OtaUpdateInfo | null;
}

const RETRY_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

const OtaForceUpdate: React.FC<IOtaForceUpdateSheetProps> = ({
  updateInfo,
}) => {
  const insets = useSafeAreaInsets();
  const { isVisible, status, displayPercent, retryDownload } =
    useOtaForceUpdate(updateInfo);

  if (!isVisible) {
    return null;
  }

  const isError = status === 'error';
  const isRestarting = status === 'restarting';

  const backgroundStyle = isError
    ? styles.backgroundError
    : isRestarting
      ? styles.backgroundRestarting
      : styles.backgroundDownloading;

  const iconCircleStyle = isError
    ? styles.iconCircleError
    : isRestarting
      ? styles.iconCircleRestarting
      : styles.iconCircleDownloading;

  const titleText = isError
    ? "Couldn't download update"
    : isRestarting
      ? 'Patch ready · Restarting...'
      : 'Downloading update...';

  const subtitleText = isError
    ? 'Check connection to continue updating'
    : isRestarting
      ? 'Applying latest update automatically'
      : 'App will restart automatically when ready';

  const bottomOffset = Math.max(insets.bottom + scale(10), scale(82));

  return (
    <BottomSheet
      detached
      enableDynamicSizing
      enablePanDownToClose={false}
      style={styles.bottomSheetStyle}
      bottomInset={bottomOffset}
      handleIndicatorStyle={styles.indicatorStyle}
      handleStyle={styles.handleStyle}
      backgroundStyle={backgroundStyle}
    >
      <BottomSheetView style={styles.container}>
        <View style={styles.topRow}>
          <View
            style={styles.leftGroup}
            accessibilityLiveRegion={isError ? 'assertive' : 'polite'}
          >
            <View
              style={iconCircleStyle}
              accessibilityElementsHidden
              importantForAccessibility="no"
            >
              {isError ? (
                <AlertCircle
                  size={scale(18)}
                  color={Colors.wicket}
                  strokeWidth={2.3}
                />
              ) : isRestarting ? (
                <Check
                  size={scale(17)}
                  color={Colors.textOnLime}
                  strokeWidth={3}
                />
              ) : (
                <CloudDownload
                  size={scale(17)}
                  color={Colors.lime}
                  strokeWidth={2.2}
                />
              )}
            </View>

            <View style={styles.textColumn}>
              <Text
                style={
                  isError
                    ? styles.titleError
                    : isRestarting
                      ? styles.titleRestarting
                      : styles.titleDownloading
                }
                numberOfLines={1}
                allowFontScaling
                maxFontSizeMultiplier={2}
              >
                {titleText}
              </Text>
              <Text
                style={isError ? styles.subtitleError : styles.subtitle}
                numberOfLines={1}
                allowFontScaling
                maxFontSizeMultiplier={2}
              >
                {subtitleText}
              </Text>
            </View>
          </View>

          {isError ? (
            <TouchableOpacity
              testID="ota-retry-btn"
              activeOpacity={0.85}
              style={styles.retryButton}
              hitSlop={RETRY_HIT_SLOP}
              onPress={retryDownload}
              accessibilityRole="button"
              accessibilityLabel="Retry"
            >
              <Text
                style={styles.retryText}
                allowFontScaling
                maxFontSizeMultiplier={2}
              >
                Retry
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.percentPill}>
              <Text
                style={styles.percentText}
                allowFontScaling
                maxFontSizeMultiplier={2}
              >
                {displayPercent}%
              </Text>
            </View>
          )}
        </View>

        {!isError ? (
          <ProgressBar
            progress={displayPercent / 100}
            height={scale(4)}
            width={null}
            color={Colors.lime}
            animated
            animationType="timing"
            borderRadius={scale(50)}
            unfilledColor={Colors.whiteAlpha14}
            borderColor={Colors.transparent}
            style={styles.progressContainer}
          />
        ) : null}
      </BottomSheetView>
    </BottomSheet>
  );
};

export default memo(OtaForceUpdate);
