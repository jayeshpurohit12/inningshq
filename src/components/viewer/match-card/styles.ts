import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale, Shadows } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: scale(16),
    padding: scale(14),
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: verticalScale(12),
    ...Shadows.card,
  },
  liveBorder: {
    borderColor: Colors.limeBorder,
    borderWidth: 1.5,
  },
  pressed: {
    opacity: 0.88,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    marginBottom: verticalScale(10),
  },
  meta: {
    flex: 1,
    fontSize: scale(12),
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(6),
  },
  teamLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    flex: 1,
  },
  teamName: {
    fontSize: scale(15),
    fontWeight: '700',
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  score: {
    fontSize: scale(15),
    fontWeight: '800',
    color: Colors.indigo,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: verticalScale(6),
    paddingTop: verticalScale(8),
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  footerMeta: {
    flex: 1,
    fontSize: scale(12),
    color: Colors.textMuted,
  },
  ctaPill: {
    backgroundColor: Colors.lime,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: scale(10),
  },
  ctaText: {
    fontSize: scale(12),
    fontWeight: '800',
    color: Colors.textOnLime,
  },
});

export default styles;
