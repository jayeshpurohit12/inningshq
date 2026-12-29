import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { moderateScale, scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(24),
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(24),
  },
  backBtn: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: 999,
    backgroundColor: Colors.surfaceMuted,
  },
  stepDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: Colors.borderStrong,
  },
  stepDotActive: {
    width: scale(18),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: Colors.indigo,
  },
  headerBlock: {
    marginBottom: verticalScale(24),
  },
  creatorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: scale(6),
    paddingHorizontal: scale(11),
    paddingVertical: verticalScale(6),
    borderRadius: 999,
    backgroundColor: Colors.indigoDeep,
    borderWidth: 1,
    borderColor: Colors.limeAlpha45,
    marginBottom: verticalScale(14),
  },
  creatorBadgeText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.lime,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: scale(30),
    fontWeight: '900',
    color: Colors.textPrimary,
    lineHeight: verticalScale(36),
    letterSpacing: -0.6,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: scale(8),
    marginTop: verticalScale(10),
  },
  subtitle: {
    fontSize: scale(14),
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3),
    borderRadius: 999,
    backgroundColor: Colors.indigoTint,
  },
  editText: {
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.indigo,
  },
  formSection: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: verticalScale(10),
  },
  otpWrap: {
    marginBottom: verticalScale(4),
  },
  otpContainer: {
    gap: scale(8),
    justifyContent: 'space-between',
  },
  box: {
    flex: 1,
    height: moderateScale(50),
    borderRadius: scale(12),
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
  },
  boxFocused: {
    borderColor: Colors.indigo,
    borderWidth: 2,
    backgroundColor: Colors.surface,
  },
  boxFilled: {
    borderColor: Colors.indigo,
    backgroundColor: Colors.limeSoft,
  },
  boxError: {
    flex: 1,
    height: moderateScale(50),
    borderRadius: scale(12),
    borderWidth: 1.5,
    borderColor: Colors.wicket,
    backgroundColor: Colors.wicketSoft,
  },
  pinText: {
    fontSize: scale(22),
    fontWeight: '800',
    color: Colors.indigo,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: verticalScale(12),
  },
  errorText: {
    flex: 1,
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.wicket,
  },
  successText: {
    flex: 1,
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.success,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: verticalScale(20),
  },
  resendHint: {
    fontSize: scale(13),
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  resendAction: {
    fontSize: scale(13),
    fontWeight: '800',
    color: Colors.indigo,
  },
  resendTimer: {
    fontWeight: '600',
    color: Colors.textMuted,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: verticalScale(20),
  },
});

export default styles;
