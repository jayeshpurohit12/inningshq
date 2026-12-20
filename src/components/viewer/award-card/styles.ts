import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(11),
    backgroundColor: Colors.surface,
    borderRadius: scale(16),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(11),
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: verticalScale(10),
    ...Shadows.card,
  },
  cardPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  highlight: {
    backgroundColor: Colors.limeQualRow,
    borderColor: Colors.limeBorder,
    borderWidth: 1.5,
  },
  iconBox: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(11),
    backgroundColor: Colors.indigoTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxHighlight: {
    backgroundColor: Colors.lime,
  },
  info: {
    flex: 1,
    gap: verticalScale(1.5),
  },
  title: {
    fontSize: scale(10.5),
    fontWeight: '800',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  name: {
    fontSize: scale(14.5),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: scale(11.5),
    fontWeight: '700',
    color: Colors.indigo,
  },
  reason: {
    fontSize: scale(11.5),
    fontWeight: '500',
    color: Colors.textSecondary,
    lineHeight: verticalScale(16),
  },
});

export default styles;
