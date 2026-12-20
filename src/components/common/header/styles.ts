import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.indigo,
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(14),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: verticalScale(44),
  },
  side: {
    width: scale(44),
    justifyContent: 'center',
  },
  rightSide: {
    alignItems: 'flex-end',
  },
  iconBtn: {
    width: scale(36),
    height: verticalScale(36),
    borderRadius: scale(18),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.whiteAlpha08,
  },
  pressed: {
    opacity: 0.7,
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    marginBottom: verticalScale(2),
  },
  brandSlash: {
    color: Colors.lime,
    fontSize: scale(12),
    fontWeight: '900',
    letterSpacing: -1,
  },
  brandText: {
    color: Colors.textInverse,
    fontSize: scale(13),
    fontWeight: '900',
    letterSpacing: 1.4,
    fontStyle: 'italic',
  },
  title: {
    color: Colors.textInverse,
    fontSize: scale(17),
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.whiteAlpha72,
    fontSize: scale(12),
    marginTop: verticalScale(1),
  },
});

export default styles;
