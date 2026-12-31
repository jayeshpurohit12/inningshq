import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: scale(22),
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(15),
    paddingBottom: verticalScale(15),
    gap: verticalScale(14),
    ...Shadows.card,
  },
  cardPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    backgroundColor: Colors.indigo,
    borderRadius: 999,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4.5),
    flexShrink: 1,
  },
  badgeText: {
    fontSize: scale(9.5),
    fontWeight: '900',
    color: Colors.textInverse,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  scorePill: {
    backgroundColor: Colors.lime,
    borderRadius: 999,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4.5),
    flexShrink: 0,
  },
  scorePillText: {
    fontSize: scale(10),
    fontWeight: '900',
    color: Colors.textOnLime,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(14),
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: verticalScale(6),
  },
  name: {
    color: Colors.textPrimary,
    fontSize: scale(21),
    fontWeight: '900',
    letterSpacing: -0.35,
    lineHeight: scale(25),
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  teamText: {
    color: Colors.textSecondary,
    fontSize: scale(13),
    fontWeight: '700',
    flexShrink: 1,
  },
  profilePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(3),
    backgroundColor: Colors.indigoTint,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: 999,
    marginTop: verticalScale(2),
  },
  profilePillText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.indigo,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: scale(14),
    paddingVertical: verticalScale(10),
  },
  statItem: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    paddingHorizontal: scale(4),
    gap: verticalScale(1),
  },
  statValue: {
    fontSize: scale(15.5),
    fontWeight: '900',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  statAccent: {
    color: Colors.indigo,
  },
  statLabel: {
    fontSize: scale(9.5),
    fontWeight: '800',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  statDivider: {
    width: 1,
    height: verticalScale(26),
    backgroundColor: Colors.border,
  },
  reason: {
    color: Colors.textSecondary,
    fontSize: scale(11.5),
    lineHeight: verticalScale(16),
    fontWeight: '500',
  },
});

export default styles;
