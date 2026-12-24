import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: scale(20),
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: scale(22),
    padding: scale(18),
    gap: verticalScale(14),
  },
  iconBox: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(14),
    backgroundColor: Colors.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    gap: verticalScale(4),
  },
  eyebrow: {
    fontSize: scale(10.5),
    fontWeight: '800',
    color: Colors.warning,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  body: {
    fontSize: scale(12.5),
    fontWeight: '600',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: verticalScale(18),
  },
  playerList: {
    gap: verticalScale(8),
  },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: scale(14),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(11),
  },
  playerCardPressed: {
    backgroundColor: Colors.limeQualRow,
    borderColor: Colors.limeDark,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: scale(14),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  playerStat: {
    fontSize: scale(11.5),
    fontWeight: '700',
    color: Colors.textMuted,
    marginTop: 1,
  },
  yesBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    borderRadius: 999,
    backgroundColor: Colors.indigo,
  },
  yesBadgeText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.lime,
  },
  actions: {
    gap: verticalScale(8),
  },
});

export default styles;
