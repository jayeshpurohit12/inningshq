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
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(10),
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
  scheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    height: moderateScale(34),
    paddingHorizontal: scale(12),
    borderRadius: scale(10),
    backgroundColor: Colors.lime,
  },
  scheduleBtnPressed: {
    opacity: 0.86,
  },
  scheduleBtnText: {
    fontSize: scale(12),
    fontWeight: '800',
    color: Colors.textOnLime,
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
  list: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(70),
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
    borderColor: Colors.wicketBorder,
    borderWidth: 1.5,
  },
  cardBody: {
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(10),
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(10),
    gap: scale(8),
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
  liveDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: Colors.live,
  },
  statusText: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.4,
  },
  statusTextLive: {
    color: Colors.live,
  },
  statusTextFinal: {
    color: Colors.indigo,
  },
  cupMeta: {
    flex: 1,
    textAlign: 'right',
    fontSize: scale(11),
    fontWeight: '600',
    color: Colors.textMuted,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(7),
  },
  teamRowLast: {
    marginBottom: 0,
  },
  teamLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(9),
    flex: 1,
    paddingRight: scale(10),
  },
  teamName: {
    flex: 1,
    fontSize: scale(14),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  scoreText: {
    fontSize: scale(14),
    fontWeight: '900',
    color: Colors.indigo,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    marginTop: verticalScale(10),
    paddingTop: verticalScale(9),
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    flexShrink: 1,
  },
  infoText: {
    fontSize: scale(11),
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    paddingHorizontal: scale(14),
    paddingBottom: verticalScale(12),
  },
  primaryAction: {
    flex: 1,
    height: moderateScale(40),
    borderRadius: scale(10),
    backgroundColor: Colors.lime,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(6),
  },
  primaryActionPressed: {
    opacity: 0.88,
  },
  primaryActionText: {
    fontSize: scale(13),
    fontWeight: '800',
    color: Colors.textOnLime,
  },
  secondaryAction: {
    flex: 1,
    height: moderateScale(40),
    borderRadius: scale(10),
    borderWidth: 1.5,
    borderColor: Colors.indigo,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(6),
  },
  secondaryActionText: {
    fontSize: scale(13),
    fontWeight: '800',
    color: Colors.indigo,
  },
  deleteBtn: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: scale(10),
    backgroundColor: Colors.wicketSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default styles;
