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
    backgroundColor: Colors.indigo,
    borderRadius: scale(20),
    padding: scale(16),
    ...Shadows.strong,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  eyebrow: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.whiteAlpha72,
    letterSpacing: 1.1,
  },
  badge: {
    backgroundColor: Colors.limeAlpha18,
    borderWidth: 1,
    borderColor: Colors.limeAlpha45,
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3),
    borderRadius: 999,
  },
  badgeText: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.lime,
    letterSpacing: 0.3,
  },
  colLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(6),
  },
  colLabelLeft: {
    flex: 1.3,
    fontSize: scale(10),
    fontWeight: '700',
    color: Colors.whiteAlpha60,
    letterSpacing: 0.7,
  },
  colLabelRight: {
    width: scale(96),
    textAlign: 'center',
    fontSize: scale(10),
    fontWeight: '700',
    color: Colors.lime,
    letterSpacing: 0.7,
  },
  grid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftCol: {
    flex: 1,
    gap: verticalScale(14),
  },
  matchCard: {
    height: moderateScale(44),
    backgroundColor: Colors.whiteAlpha08,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: Colors.whiteAlpha60,
    justifyContent: 'center',
    paddingHorizontal: scale(10),
  },
  matchCardBye: {
    backgroundColor: Colors.limeAlpha14,
    borderColor: Colors.lime,
  },
  matchCardCustom: {
    borderStyle: 'dashed',
  },
  seedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(6),
  },
  seedPill: {
    minWidth: scale(28),
    height: moderateScale(24),
    paddingHorizontal: scale(7),
    borderRadius: scale(6),
    backgroundColor: Colors.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seedPillLime: {
    backgroundColor: Colors.lime,
  },
  seedText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.textInverse,
  },
  seedTextDark: {
    color: Colors.textOnLime,
  },
  vsText: {
    fontSize: scale(11),
    fontWeight: '600',
    color: Colors.whiteAlpha70,
  },
  tagText: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.whiteAlpha75,
    letterSpacing: 0.5,
  },
  tagTextLime: {
    color: Colors.lime,
  },
  connectorWrap: {
    width: scale(36),
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightCol: {
    width: scale(96),
  },
  finalCard: {
    height: moderateScale(94),
    borderRadius: scale(14),
    backgroundColor: Colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(8),
  },
  trophyCircle: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: Colors.limeDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(5),
  },
  finalTitle: {
    fontSize: scale(14),
    fontWeight: '900',
    color: Colors.textOnLime,
  },
  finalSub: {
    fontSize: scale(10),
    fontWeight: '700',
    color: Colors.indigo,
  },
});

export default styles;
