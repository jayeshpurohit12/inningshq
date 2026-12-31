import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(10),
    paddingHorizontal: scale(2),
  },
  sectionTitle: {
    fontSize: scale(11.5),
    fontWeight: '900',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
  },
  countPill: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.textMuted,
  },
  list: {
    gap: verticalScale(10),
  },
});

export default styles;
