import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

export const styles = StyleSheet.create({
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: 999,
    backgroundColor: Colors.surfaceMuted,
  },
  stepDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: Colors.borderStrong,
  },
  stepDotActive: {
    width: scale(18),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: Colors.indigo,
  },
});

export default styles;
