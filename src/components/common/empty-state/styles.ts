import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(40),
    paddingHorizontal: scale(24),
  },
  icon: {
    marginBottom: verticalScale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: scale(17),
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: scale(13),
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: verticalScale(6),
    lineHeight: verticalScale(19),
  },
  btn: {
    marginTop: verticalScale(18),
    minWidth: scale(180),
  },
});

export default styles;
