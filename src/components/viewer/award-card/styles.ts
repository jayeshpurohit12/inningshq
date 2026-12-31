import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: scale(18),
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(13),
    paddingBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: Colors.border,
    gap: verticalScale(10),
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  titlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3.5),
    borderRadius: 999,
    flexShrink: 1,
  },
  pillAmber: {
    backgroundColor: Colors.warningSoft,
  },
  pillIndigo: {
    backgroundColor: Colors.indigoTint,
  },
  pillEmerald: {
    backgroundColor: Colors.successSoft,
  },
  pillLime: {
    backgroundColor: Colors.limeSoft,
  },
  titleText: {
    fontSize: scale(9.5),
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  titleTextAmber: {
    color: Colors.warning,
  },
  titleTextIndigo: {
    color: Colors.indigo,
  },
  titleTextEmerald: {
    color: Colors.success,
  },
  titleTextLime: {
    color: Colors.limeText,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: scale(4),
    flexShrink: 0,
  },
  metricValue: {
    fontSize: scale(16),
    fontWeight: '900',
    color: Colors.indigo,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.3,
  },
  metricSub: {
    fontSize: scale(9.5),
    fontWeight: '800',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: verticalScale(2),
  },
  name: {
    fontSize: scale(16),
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  reason: {
    fontSize: scale(11.5),
    fontWeight: '500',
    color: Colors.textSecondary,
    lineHeight: verticalScale(16),
  },
});

export default styles;
