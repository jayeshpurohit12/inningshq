import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: scale(16),
    paddingBottom: verticalScale(36),
    gap: verticalScale(14),
  },
  heroOuter: {
    borderRadius: scale(22),
    overflow: 'hidden',
    ...Shadows.card,
  },
  heroInner: {
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(24),
    alignItems: 'center',
    gap: verticalScale(6),
  },
  crestRing: {
    padding: scale(3),
    borderRadius: scale(40),
    borderWidth: 2,
    borderColor: Colors.limeAlpha45,
    marginTop: verticalScale(4),
  },
  champName: {
    color: Colors.textInverse,
    fontSize: scale(25),
    fontWeight: '900',
    marginTop: verticalScale(6),
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  champTag: {
    color: Colors.lime,
    fontSize: scale(12),
    fontWeight: '900',
    letterSpacing: 3,
  },
  cta: {
    marginTop: verticalScale(2),
  },
});

export default styles;
