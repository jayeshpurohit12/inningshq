import React, { memo } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Radio } from 'lucide-react-native';
import PrimaryButton from '../../../components/common/primary-button';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';

interface ConfirmStopModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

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

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: scale(20),
  },
  card: {
    width: '100%',
    maxWidth: scale(380),
    backgroundColor: Colors.surface,
    borderRadius: scale(22),
    borderWidth: 1,
    borderColor: Colors.border,
    padding: scale(20),
    alignItems: 'center',
    gap: scale(10),
  },
  iconCircle: {
    width: scale(46),
    height: scale(46),
    borderRadius: scale(23),
    backgroundColor: Colors.liveSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: scale(17),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  body: {
    fontSize: scale(12.5),
    fontWeight: '500',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: scale(18),
  },
  actions: {
    flexDirection: 'row',
    gap: scale(10),
    width: '100%',
    marginTop: scale(6),
  },
  flex: {
    flex: 1,
  },
});

export default ConfirmStopModal;
