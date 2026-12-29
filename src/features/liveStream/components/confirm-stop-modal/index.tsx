import React, { memo } from 'react';
import { Modal, Text, View } from 'react-native';
import { Radio } from 'lucide-react-native';
import PrimaryButton from '../../../../components/common/primary-button';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

import type { ConfirmStopModalProps } from './interfaces';
import styles from './styles';

export const ConfirmStopModal = memo(
  ({ visible, onCancel, onConfirm }: ConfirmStopModalProps) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      supportedOrientations={['landscape-left', 'landscape-right', 'portrait']}
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Radio size={scale(20)} color={Colors.live} />
          </View>
          <Text style={styles.title}>Stop YouTube Live?</Text>
          <Text style={styles.body}>
            This will end the live RTMPS broadcast to YouTube immediately. Your
            local camera, encoder, and scoreboard overlay will shut down
            cleanly.
          </Text>
          <View style={styles.actions}>
            <PrimaryButton
              title="Keep Streaming"
              variant="outline"
              onPress={onCancel}
              style={styles.flex}
            />
            <PrimaryButton
              title="Stop Stream"
              variant="danger"
              onPress={onConfirm}
              style={styles.flex}
            />
          </View>
        </View>
      </View>
    </Modal>
  ),
);

export default ConfirmStopModal;
