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
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    height: moderateScale(36),
    paddingHorizontal: scale(13),
    borderRadius: scale(10),
    backgroundColor: Colors.lime,
  },
  addBtnPressed: {
    opacity: 0.86,
  },
  addBtnText: {
    fontSize: scale(13),
    fontWeight: '800',
    color: Colors.textOnLime,
  },
  switcherWrap: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  switcherRow: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
    gap: scale(8),
  },
  cupChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    height: moderateScale(34),
    paddingLeft: scale(6),
    paddingRight: scale(12),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
  },
  cupChipActive: {
    borderColor: Colors.indigo,
    backgroundColor: Colors.indigo,
  },
  cupChipText: {
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.textPrimary,
    maxWidth: scale(140),
  },
  cupChipTextActive: {
    color: Colors.textInverse,
  },
  list: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(70),
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    backgroundColor: Colors.surface,
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(14),
    ...Shadows.card,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryName: {
    fontSize: scale(15),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: verticalScale(2),
  },
  statusDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
  },
  statusDotPublished: {
    backgroundColor: Colors.success,
  },
  statusDotDraft: {
    backgroundColor: Colors.warning,
  },
  summaryMeta: {
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  lockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(4),
    borderRadius: 999,
    backgroundColor: Colors.warningSoft,
  },
  lockText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.warning,
  },
  teamCard: {
    backgroundColor: Colors.surface,
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: verticalScale(12),
    overflow: 'hidden',
    ...Shadows.card,
  },
  teamTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(12),
  },
  teamTopPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  teamInfo: {
    flex: 1,
  },
  teamName: {
    fontSize: scale(16),
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  leaderText: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: verticalScale(3),
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: 999,
    backgroundColor: Colors.indigoTint,
  },
  countText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.indigo,
  },
  rosterWrap: {
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(6),
    backgroundColor: Colors.background,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    paddingVertical: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  playerRowLast: {
    borderBottomWidth: 0,
  },
  playerBody: {
    flex: 1,
  },
  playerName: {
    fontSize: scale(13),
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  playerRole: {
    fontSize: scale(11),
    fontWeight: '500',
    color: Colors.textMuted,
    marginTop: verticalScale(1),
  },
  emptyPlayers: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textMuted,
    textAlign: 'center',
    paddingVertical: verticalScale(10),
  },
  actionBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  actionBtn: {
    flex: 1,
    height: moderateScale(40),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(6),
  },
  actionBtnPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  actionDivider: {
    width: 1,
    backgroundColor: Colors.divider,
    marginVertical: verticalScale(8),
  },
  actionText: {
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.indigo,
  },
  deleteText: {
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.wicket,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default styles;
