import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { padding: scale(16), paddingBottom: verticalScale(32) },
  hero: {
    borderRadius: scale(22),
    padding: scale(24),
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  trophy: { fontSize: scale(40), marginBottom: verticalScale(8) },
  champName: {
    color: Colors.textInverse,
    fontSize: scale(26),
    fontWeight: '900',
    marginTop: verticalScale(10),
  },
  champTag: {
    color: Colors.lime,
    fontSize: scale(16),
    fontWeight: '900',
    letterSpacing: 3,
    marginTop: verticalScale(2),
  },
  cta: { marginTop: verticalScale(10) },
});

export default styles;
