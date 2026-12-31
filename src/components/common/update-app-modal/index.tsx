import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Modal, Text, View } from 'react-native';
import { Download } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import {
  hotUpdater,
  isForceOtaUpdate,
  type OtaUpdateInfo,
  useOtaDownloadProgress,
} from '../../../utils/app-updates';
import PrimaryButton from '../primary-button';
import ProgressBar from '../progress-bar';
import { styles } from './styles';

export interface UpdateAppModalProps {
  visible: boolean;
  updateInfo: OtaUpdateInfo | null;
  onClose: () => void;
}

const DEFAULT_OTA_MESSAGE =
  'A new update is ready with improvements and fixes. Update now for the best experience.';

const OtaDownloadProgressSection = memo(() => {
  const percentage = useOtaDownloadProgress();
  return (
    <View style={styles.progressWrap}>
      <ProgressBar
        progress={percentage / 100}
        height={scale(8)}
        width={null}
        color={Colors.indigo}
        animated
        animationType="timing"
        borderRadius={scale(50)}
        unfilledColor={Colors.surfaceMuted}
        borderColor={Colors.transparent}
      />
      <Text style={styles.progressText}>{percentage}%</Text>
    </View>
  );
});

const UpdateAppModal: React.FC<UpdateAppModalProps> = ({
  visible,
  updateInfo,
  onClose,
}) => {
  const bottomInset = useSafeAreaInsets().bottom;
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  const isForceUpdate = isForceOtaUpdate(updateInfo);
  const isModalVisible = visible && Boolean(updateInfo) && !isForceUpdate;
  const isModalVisibleRef = useRef(isModalVisible);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    isModalVisibleRef.current = isModalVisible;
    if (!isModalVisible) {
      setIsUpdating(false);
      setErrorMessage(null);
    }
  }, [isModalVisible]);

  const handleClose = useCallback(() => {
    if (!isUpdating) {
      onClose();
    }
  }, [isUpdating, onClose]);

  const updateProcess = useCallback(async () => {
    if (!updateInfo) {
      onClose();
      return;
    }

    setErrorMessage(null);
    setIsUpdating(true);
    try {
      const updated = await updateInfo.updateBundle();
      if (!isMountedRef.current || !isModalVisibleRef.current) {
        return;
      }
      if (!updated) {
        setIsUpdating(false);
        setErrorMessage('Could not download update. Please try again.');
        return;
      }
      await hotUpdater.reload();
    } catch {
      if (!isMountedRef.current || !isModalVisibleRef.current) {
        return;
      }
      setIsUpdating(false);
      setErrorMessage('Could not download update. Please try again.');
    }
  }, [onClose, updateInfo]);

  const sheetPaddingStyle = useMemo(
    () => ({
      paddingBottom: Math.max(bottomInset, verticalScale(16)),
    }),
    [bottomInset],
  );

  const description = updateInfo?.message?.trim() || DEFAULT_OTA_MESSAGE;

  return (
    <Modal
      visible={isModalVisible}
      transparent
      animationType="slide"
      statusBarTranslucent
      hardwareAccelerated
      onRequestClose={handleClose}
    >
      <View style={styles.backdropContainer}>
        <View style={[styles.modalContainer, sheetPaddingStyle]}>
          <View style={styles.handleBar} />

          <View
            style={styles.iconCircle}
            accessibilityElementsHidden
            importantForAccessibility="no"
          >
            <Download
              size={scale(22)}
              color={Colors.indigo}
              strokeWidth={2.3}
            />
          </View>

          <Text style={styles.heading}>Update Available</Text>
          <Text style={styles.modalText}>{description}</Text>

          {isUpdating ? <OtaDownloadProgressSection /> : null}

          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          <View style={styles.buttonContainer}>
            {!isUpdating ? (
              <PrimaryButton
                title="Later"
                variant="outline"
                onPress={handleClose}
                style={styles.actionBtn}
              />
            ) : null}

            <PrimaryButton
              title={isUpdating ? 'Updating...' : 'Update Now'}
              variant="lime"
              disabled={isUpdating}
              loading={isUpdating}
              onPress={updateProcess}
              style={styles.actionBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default memo(UpdateAppModal);
