import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

export const styles = StyleSheet.create({
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: verticalScale(20),
  },
  resendHint: {
    fontSize: scale(13),
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  resendAction: {
    fontSize: scale(13),
    fontWeight: '800',
    color: Colors.indigo,
  },
  resendTimer: {
    fontWeight: '600',
    color: Colors.textMuted,
  },
});

export default styles;
