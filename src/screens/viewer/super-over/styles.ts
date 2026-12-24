import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { padding: scale(16), paddingBottom: verticalScale(32) },
  tiedCard: { alignItems: 'center', marginBottom: verticalScale(14) },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: verticalScale(12),
  },
  teamCol: { alignItems: 'center', flex: 1 },
  teamName: {
    fontSize: scale(12),
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: verticalScale(6),
    textAlign: 'center',
  },
  midCol: { alignItems: 'center', gap: scale(6) },
  tiedScore: {
    fontSize: scale(22),
    fontWeight: '900',
    color: Colors.indigo,
    fontVariant: ['tabular-nums'],
  },
  superTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  superTitle: { fontSize: scale(20), fontWeight: '900', color: Colors.indigo },
  superSub: {
    fontSize: scale(13),
    color: Colors.textSecondary,
    marginTop: verticalScale(4),
  },
  mb: { marginBottom: verticalScale(18) },
  ruleNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(7),
    backgroundColor: Colors.surfaceMuted,
    padding: scale(12),
    borderRadius: scale(12),
    marginTop: verticalScale(4),
  },
  ruleText: {
    flex: 1,
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.textSecondary,
  },
});

export default styles;
