import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: scale(11),
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});

export const bgStyles = StyleSheet.create({
  lime: { backgroundColor: Colors.lime },
  live: { backgroundColor: Colors.liveSoft },
  indigo: { backgroundColor: Colors.indigoTint },
  muted: { backgroundColor: Colors.surfaceMuted },
  success: { backgroundColor: Colors.successSoft },
  warning: { backgroundColor: Colors.warningSoft },
});

export const textStyles = StyleSheet.create({
  lime: { color: Colors.textOnLime },
  live: { color: Colors.live },
  indigo: { color: Colors.indigo },
  muted: { color: Colors.textSecondary },
  success: { color: Colors.success },
  warning: { color: Colors.warning },
});

export default styles;
