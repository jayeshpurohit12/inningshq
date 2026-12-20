import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { moderateScale, scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(28),
    gap: verticalScale(10),
  },
  title: {
    fontSize: scale(16),
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  message: {
    fontSize: scale(13),
    fontWeight: '500',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: verticalScale(18),
  },
  retryBtn: {
    marginTop: verticalScale(4),
    paddingHorizontal: scale(18),
    height: moderateScale(40),
    borderRadius: scale(10),
    backgroundColor: Colors.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnPressed: {
    opacity: 0.85,
  },
  retryText: {
    fontSize: scale(13),
    fontWeight: '800',
    color: Colors.textInverse,
  },
});

export default styles;
