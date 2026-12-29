import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    gap: scale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    borderRadius: 999,
    backgroundColor: Colors.limeAlpha14,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
  },
  compact: {
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(4),
  },
  pressed: {
    opacity: 0.72,
  },
  text: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.lime,
    fontVariant: ['tabular-nums'],
  },
});

export default styles;
