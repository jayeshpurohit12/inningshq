import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  outer: {
    borderRadius: scale(20),
    overflow: 'hidden',
    ...Shadows.card,
  },
  inner: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(15),
    paddingBottom: verticalScale(15),
    gap: verticalScale(13),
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
    backgroundColor: Colors.lime,
    borderRadius: 999,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
  },
  badgeText: {
    fontSize: scale(10),
    fontWeight: '900',
    color: Colors.indigo,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  scorePill: {
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3.5),
    borderRadius: 999,
    backgroundColor: Colors.whiteAlpha08,
  },
  scorePillText: {
    fontSize: scale(10.5),
    fontWeight: '800',
    color: Colors.lime,
    fontVariant: ['tabular-nums'],
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  avatarRing: {
    padding: scale(2.5),
    borderRadius: scale(30),
    borderWidth: 1.5,
    borderColor: Colors.limeAlpha45,
  },
  info: {
    flex: 1,
    gap: verticalScale(2),
  },
  name: {
    color: Colors.textInverse,
    fontSize: scale(22),
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  team: {
    color: Colors.whiteAlpha75,
    fontSize: scale(12.5),
    fontWeight: '700',
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.whiteAlpha08,
    borderRadius: scale(13),
    paddingVertical: verticalScale(10),
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: scale(4),
  },
  statValue: {
    fontSize: scale(15),
    fontWeight: '900',
    color: Colors.textInverse,
    fontVariant: ['tabular-nums'],
  },
  statLime: {
    color: Colors.lime,
  },
  statLabel: {
    fontSize: scale(9.5),
    fontWeight: '700',
    color: Colors.whiteAlpha60,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: verticalScale(22),
    backgroundColor: Colors.whiteAlpha08,
  },
  reason: {
    color: Colors.whiteAlpha80,
    fontSize: scale(12),
    lineHeight: verticalScale(17),
    fontWeight: '600',
  },
});

export default styles;
