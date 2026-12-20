import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  topBar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  iconBtn: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  headerText: {
    flex: 1,
  },
  headerEyebrow: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
});

export default styles;
