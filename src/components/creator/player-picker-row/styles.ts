import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { moderateScale, scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  wrap: {
    marginBottom: verticalScale(12),
  },
  label: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: verticalScale(6),
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    minHeight: moderateScale(46),
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
  },
  pressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  textCol: {
    flex: 1,
  },
  value: {
    fontSize: scale(14),
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  placeholder: {
    color: Colors.textMuted,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginTop: verticalScale(1),
  },
  chevron: {
    fontSize: scale(18),
    color: Colors.textSecondary,
    marginTop: verticalScale(-4),
  },
});

export default styles;
