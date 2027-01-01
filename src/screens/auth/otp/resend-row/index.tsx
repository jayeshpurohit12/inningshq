import React, { memo, useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import styles from './styles';

export interface OtpResendRowProps {
  /** Duration in seconds for the current cooldown window. */
  cooldownSeconds: number;
  /** Increment to start a fresh countdown window (e.g. after a successful resend). */
  resetNonce: number;
  isResending: boolean;
  onResend: () => void;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function computeRemaining(expiresAtMs: number): number {
  return Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
}

export const OtpResendRow: React.FC<OtpResendRowProps> = memo(
  ({ cooldownSeconds, resetNonce, isResending, onResend }) => {
    const [expiresAt, setExpiresAt] = useState(
      () => Date.now() + Math.max(0, cooldownSeconds) * 1000,
    );
    const [remaining, setRemaining] = useState(() =>
      Math.max(0, Math.ceil(cooldownSeconds)),
    );

    useEffect(() => {
      if (resetNonce === 0) return;
      const nextExpiry = Date.now() + Math.max(0, cooldownSeconds) * 1000;
      setExpiresAt(nextExpiry);
      setRemaining(computeRemaining(nextExpiry));
    }, [cooldownSeconds, resetNonce]);

    const isActive = remaining > 0;
    useEffect(() => {
      if (!isActive) return;
      const syncRemaining = () => {
        setRemaining(computeRemaining(expiresAt));
      };
      const timer = setInterval(syncRemaining, 1000);
      const subscription = AppState.addEventListener('change', nextState => {
        if (nextState === 'active') syncRemaining();
      });
      return () => {
        clearInterval(timer);
        subscription.remove();
      };
    }, [expiresAt, isActive]);

    const disabled = isActive || isResending;
    const handlePress = useCallback(() => {
      if (disabled) return;
      onResend();
    }, [disabled, onResend]);

    return (
      <View style={styles.resendRow}>
        <Text style={styles.resendHint}>Didn’t receive it?</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          disabled={disabled}
          hitSlop={8}
          onPress={handlePress}
        >
          <Text style={[styles.resendAction, disabled && styles.resendTimer]}>
            {isResending
              ? 'Sending…'
              : remaining > 0
              ? `Resend in ${formatTimer(remaining)}`
              : 'Resend code'}
          </Text>
        </Pressable>
      </View>
    );
  },
);

OtpResendRow.displayName = 'OtpResendRow';

export default OtpResendRow;
