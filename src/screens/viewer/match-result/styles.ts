import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { padding: scale(16), paddingBottom: verticalScale(32) },
  resultHeader: { alignItems: 'center', marginBottom: verticalScale(14) },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: verticalScale(10),
  },
  teamCol: { alignItems: 'center', flex: 1 },
  teamName: {
    fontSize: scale(12),
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: verticalScale(4),
    textAlign: 'center',
  },
  lineScore: {
    fontSize: scale(13),
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  mvpBanner: {
    borderRadius: scale(20),
    padding: scale(20),
    marginBottom: verticalScale(14),
  },
  mvpName: {
    color: Colors.textInverse,
    fontSize: scale(28),
    fontWeight: '900',
    marginTop: verticalScale(10),
  },
  mvpReason: {
    color: Colors.whiteAlpha82,
    fontSize: scale(13),
    marginTop: verticalScale(6),
    fontWeight: '600',
  },
  cta: { marginTop: verticalScale(10) },
});

export default styles;
