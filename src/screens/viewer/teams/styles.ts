import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  switcherWrap: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  switcherRow: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    gap: scale(14),
  },
  crestTab: {
    alignItems: 'center',
    width: scale(72),
    paddingBottom: verticalScale(6),
    borderBottomWidth: 3,
    borderBottomColor: Colors.transparent,
  },
  crestTabOn: { borderBottomColor: Colors.limeDark },
  crestName: {
    fontSize: scale(11),
    fontWeight: '700',
    color: Colors.textSecondary,
    marginTop: verticalScale(4),
    textAlign: 'center',
  },
  crestNameOn: { color: Colors.indigo, fontWeight: '900' },
  teamBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    padding: scale(16),
    backgroundColor: Colors.surface,
    marginBottom: verticalScale(8),
  },
  bannerInfo: { flex: 1 },
  bannerName: {
    fontSize: scale(20),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  bannerSub: {
    fontSize: scale(13),
    color: Colors.textSecondary,
    marginTop: verticalScale(2),
  },
  list: { paddingHorizontal: scale(16), paddingBottom: verticalScale(32) },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    backgroundColor: Colors.surface,
    borderRadius: scale(14),
    padding: scale(12),
    marginBottom: verticalScale(8),
    borderWidth: 1,
    borderColor: Colors.border,
  },
  playerInfo: { flex: 1 },
  playerName: {
    fontSize: scale(15),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  playerRole: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginTop: verticalScale(1),
  },
  arrow: { fontSize: scale(22), color: Colors.textMuted },
});

export default styles;
