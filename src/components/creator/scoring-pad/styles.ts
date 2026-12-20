import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import {
  moderateScale,
  scale,
  Shadows,
  verticalScale,
} from '../../../constants/Layout';

export const styles = StyleSheet.create({
  container: {
    gap: verticalScale(8),
  },
  row: {
    flexDirection: 'row',
    gap: scale(8),
  },
  key: {
    flex: 1,
    height: moderateScale(54),
    borderRadius: scale(14),
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  keyWide: {
    flex: 2.08,
  },
  keyDot: {
    backgroundColor: Colors.surfaceMuted,
    borderColor: Colors.borderStrong,
  },
  keyFour: {
    backgroundColor: Colors.lime,
    borderColor: Colors.limeDark,
  },
  keySix: {
    backgroundColor: Colors.indigo,
    borderColor: Colors.indigoSoft,
  },
  keyPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  disabled: {
    opacity: 0.42,
  },
  keyText: {
    fontSize: scale(21),
    fontWeight: '900',
    color: Colors.textPrimary,
    lineHeight: scale(24),
  },
  keyTextFour: {
    color: Colors.indigo,
  },
  keyTextSix: {
    color: Colors.lime,
  },
  keySub: {
    fontSize: scale(9),
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  keySubFour: {
    color: Colors.indigoMid,
  },
  keySubSix: {
    color: Colors.whiteAlpha75,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: verticalScale(2),
  },
  extrasRow: {
    flexDirection: 'row',
    gap: scale(8),
  },
  actionRow: {
    flexDirection: 'row',
    gap: scale(8),
  },
  extraBtn: {
    flex: 1,
    height: moderateScale(44),
    borderRadius: scale(12),
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  extraText: {
    fontSize: scale(13),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  extraSub: {
    fontSize: scale(9),
    fontWeight: '600',
    color: Colors.textMuted,
    marginTop: 1,
  },
  undoBtn: {
    flex: 0.95,
    flexDirection: 'row',
    gap: scale(5),
    backgroundColor: Colors.surfaceMuted,
  },
  penaltyBtn: {
    flex: 0.95,
  },
  wicketBtn: {
    flex: 1.5,
    height: moderateScale(46),
    borderRadius: scale(12),
    backgroundColor: Colors.wicket,
    borderWidth: 1,
    borderColor: Colors.wicket,
    flexDirection: 'row',
    gap: scale(6),
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  wicketText: {
    fontSize: scale(14),
    fontWeight: '900',
    color: Colors.textInverse,
    letterSpacing: 0.5,
  },
});

export default styles;
