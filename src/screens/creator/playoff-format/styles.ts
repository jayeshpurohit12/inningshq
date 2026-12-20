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
  topBar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  backBtn: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: scale(17),
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  headerSub: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textMuted,
    marginTop: verticalScale(1),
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
  scrollContent: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(20),
  },
  bracketWrap: {
    marginBottom: verticalScale(18),
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(10),
    paddingHorizontal: scale(2),
  },
  sectionTitle: {
    fontSize: scale(12),
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  sectionHint: {
    fontSize: scale(11),
    fontWeight: '600',
    color: Colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: verticalScale(10),
    marginBottom: verticalScale(14),
  },
  tile: {
    width: '48.5%',
    backgroundColor: Colors.surface,
    borderRadius: scale(16),
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: scale(13),
    ...Shadows.card,
  },
  tileActive: {
    borderColor: Colors.indigo,
    backgroundColor: Colors.surface,
  },
  tilePressed: {
    opacity: 0.88,
  },
  tileDisabled: {
    opacity: 0.65,
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(10),
  },
  iconBox: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(10),
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: Colors.indigo,
  },
  checkCircle: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleActive: {
    borderColor: Colors.limeDark,
    backgroundColor: Colors.lime,
  },
  tileTitle: {
    fontSize: scale(15),
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  tileTag: {
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.textMuted,
    marginTop: verticalScale(2),
  },
  tileTagActive: {
    color: Colors.indigo,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(10),
    backgroundColor: Colors.surface,
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: scale(13),
    paddingVertical: verticalScale(11),
  },
  summaryIconWrap: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(12),
    backgroundColor: Colors.indigoTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(1),
  },
  summaryBody: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: scale(12),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  summaryText: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textSecondary,
    lineHeight: verticalScale(17),
    marginTop: verticalScale(2),
  },
  bottomBar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(12),
  },
  cta: {
    height: moderateScale(48),
  },
});

export default styles;
