import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  wrap: {
    backgroundColor: Colors.surface,
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(10),
    ...Shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(8),
  },
  title: {
    fontSize: scale(11),
    fontWeight: '900',
    color: Colors.textSecondary,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  hint: {
    fontSize: scale(10),
    fontWeight: '700',
    color: Colors.textMuted,
  },
  scrollContent: {
    alignItems: 'center',
    paddingRight: scale(8),
  },
  overGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  overBadge: {
    backgroundColor: Colors.indigoTint,
    borderRadius: scale(8),
    paddingHorizontal: scale(7),
    paddingVertical: verticalScale(4),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(2),
  },
  overBadgeLatest: {
    backgroundColor: Colors.indigo,
  },
  overLabel: {
    fontSize: scale(10),
    fontWeight: '900',
    color: Colors.indigo,
    letterSpacing: 0.3,
  },
  overLabelLatest: {
    color: Colors.lime,
  },
  overRuns: {
    fontSize: scale(9),
    fontWeight: '700',
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  overRunsLatest: {
    color: Colors.whiteAlpha80,
  },
  ballsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  divider: {
    width: 1,
    height: verticalScale(26),
    backgroundColor: Colors.borderStrong,
    marginHorizontal: scale(10),
  },
  chip: {
    minWidth: scale(30),
    height: scale(30),
    paddingHorizontal: scale(7),
    borderRadius: scale(15),
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipLatest: {
    borderWidth: 2,
    borderColor: Colors.indigo,
  },
  four: {
    backgroundColor: Colors.lime,
    borderColor: Colors.limeDark,
  },
  six: {
    backgroundColor: Colors.indigo,
    borderColor: Colors.indigo,
  },
  wicket: {
    backgroundColor: Colors.wicket,
    borderColor: Colors.wicket,
  },
  extra: {
    backgroundColor: Colors.warningSoft,
    borderColor: Colors.borderStrong,
  },
  chipText: {
    fontSize: scale(11.5),
    fontWeight: '800',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  lightText: {
    color: Colors.textInverse,
  },
  darkText: {
    color: Colors.indigo,
  },
});

export default styles;
