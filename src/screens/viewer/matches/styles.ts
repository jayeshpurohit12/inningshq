import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import {
  moderateScale,
  scale,
  Shadows,
  verticalScale,
} from '../../../constants/Layout';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topHeader: {
    backgroundColor: Colors.surface,
    paddingHorizontal: scale(18),
    paddingBottom: verticalScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(12),
  },
  titleGroup: {
    flex: 1,
  },
  eyebrow: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1.1,
  },
  screenTitle: {
    fontSize: scale(20),
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    borderRadius: 999,
    backgroundColor: Colors.liveSoft,
  },
  liveDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: Colors.live,
  },
  liveChipText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.live,
  },
  tabBar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabItem: {
    minHeight: moderateScale(42),
    paddingVertical: verticalScale(4),
  },
  tabIndicator: {
    backgroundColor: Colors.indigo,
    height: verticalScale(2.5),
    borderRadius: 999,
  },
  tabLabel: {
    fontSize: scale(13),
    fontWeight: '800',
    textTransform: 'none',
    letterSpacing: 0,
  },
  filterWrap: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  filterContent: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(9),
    gap: scale(8),
  },
  filterPill: {
    paddingHorizontal: scale(12),
    height: moderateScale(30),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: Colors.indigo,
    borderColor: Colors.indigo,
  },
  filterText: {
    fontSize: scale(11.5),
    fontWeight: '700',
    color: Colors.textSecondary,
    maxWidth: scale(150),
  },
  filterTextActive: {
    color: Colors.lime,
  },
  list: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(48),
  },
  listEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: verticalScale(12),
    overflow: 'hidden',
    ...Shadows.card,
  },
  cardLive: {
    borderColor: Colors.limeDark,
    borderWidth: 1.5,
  },
  cardPressed: {
    opacity: 0.88,
  },
  cardBody: {
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(10),
    gap: verticalScale(8),
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(7),
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(3),
    borderRadius: 999,
    backgroundColor: Colors.surfaceMuted,
  },
  statusBadgeLive: {
    backgroundColor: Colors.liveSoft,
  },
  statusBadgeFinal: {
    backgroundColor: Colors.indigoTint,
  },
  statusText: {
    fontSize: scale(10),
    fontWeight: '900',
    color: Colors.textSecondary,
    letterSpacing: 0.6,
  },
  statusTextLive: {
    color: Colors.live,
  },
  statusTextFinal: {
    color: Colors.indigo,
  },
  mineBadge: {
    paddingHorizontal: scale(7),
    paddingVertical: verticalScale(2.5),
    borderRadius: 999,
    backgroundColor: Colors.lime,
  },
  mineBadgeText: {
    fontSize: scale(9.5),
    fontWeight: '900',
    color: Colors.indigo,
    letterSpacing: 0.4,
  },
  cupMeta: {
    flex: 1,
    textAlign: 'right',
    fontSize: scale(11.5),
    fontWeight: '700',
    color: Colors.textMuted,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(10),
  },
  teamLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(9),
  },
  teamName: {
    flexShrink: 1,
    fontSize: scale(14),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  scoreText: {
    fontSize: scale(13.5),
    fontWeight: '900',
    color: Colors.indigo,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(10),
    backgroundColor: Colors.surfaceMuted,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(9),
  },
  footerLive: {
    backgroundColor: Colors.limeQualRow,
    borderTopColor: Colors.limeBorder,
  },
  infoStack: {
    flex: 1,
    gap: verticalScale(2),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
  },
  infoText: {
    flexShrink: 1,
    fontSize: scale(11.5),
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingHorizontal: scale(11),
    paddingVertical: verticalScale(6),
    borderRadius: scale(9),
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ctaPillLive: {
    backgroundColor: Colors.lime,
    borderColor: Colors.limeDark,
  },
  ctaPillFinal: {
    backgroundColor: Colors.indigoTint,
    borderColor: Colors.indigoTint,
  },
  ctaText: {
    fontSize: scale(11.5),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  ctaTextLive: {
    color: Colors.indigo,
    fontWeight: '900',
  },
  ctaTextFinal: {
    color: Colors.indigo,
  },
});

export default styles;
