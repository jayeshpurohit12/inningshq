import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { moderateScale, scale, verticalScale } from '../../../constants/Layout';

export const SWITCH_TRACK_WIDTH = scale(46);
export const SWITCH_TRACK_PADDING = scale(3);
export const SWITCH_THUMB_SIZE = scale(20);
export const SWITCH_THUMB_TRAVEL =
  SWITCH_TRACK_WIDTH - SWITCH_TRACK_PADDING * 2 - SWITCH_THUMB_SIZE;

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
    marginBottom: verticalScale(28),
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  logoMark: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(10),
    backgroundColor: Colors.indigo,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(3),
  },
  logoSlash: {
    width: scale(3),
    height: verticalScale(14),
    borderRadius: scale(2),
    backgroundColor: Colors.lime,
    transform: [{ skewX: '-18deg' }],
  },
  brandName: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.indigo,
    letterSpacing: 1.6,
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
  title: {
    fontSize: scale(30),
    fontWeight: '900',
    color: Colors.textPrimary,
    lineHeight: verticalScale(36),
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: scale(14),
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: verticalScale(10),
    lineHeight: verticalScale(21),
  },
  formSection: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: verticalScale(8),
  },
  hiddenCaret: {
    width: 0,
    height: 0,
  },
  phoneContainer: {
    height: moderateScale(48),
    borderRadius: scale(12),
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 0,
    paddingVertical: 0,
    alignItems: 'center',
  },
  phoneContainerFocused: {
    borderColor: Colors.indigo,
    backgroundColor: Colors.surface,
  },
  phoneContainerError: {
    borderColor: Colors.wicket,
    backgroundColor: Colors.wicketSoft,
  },
  flagContainer: {
    backgroundColor: Colors.transparent,
    paddingLeft: scale(12),
    paddingRight: scale(8),
    paddingVertical: 0,
    borderTopLeftRadius: scale(12),
    borderBottomLeftRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(6),
  },
  flag: {
    fontSize: scale(18),
    marginRight: 0,
  },
  divider: {
    height: moderateScale(20),
    width: 1,
    backgroundColor: Colors.borderStrong,
    marginLeft: 0,
    marginRight: 0,
  },
  callingCode: {
    fontSize: scale(15),
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  phoneInput: {
    flex: 1,
    fontSize: scale(16),
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.6,
    paddingHorizontal: scale(10),
    paddingVertical: 0,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: verticalScale(10),
  },
  hintText: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textMuted,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: verticalScale(10),
  },
  errorText: {
    flex: 1,
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.wicket,
  },
  creatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    marginTop: verticalScale(20),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(14),
    borderRadius: scale(14),
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
  },
  creatorIconBadge: {
    width: scale(38),
    height: scale(38),
    borderRadius: scale(11),
    borderWidth: 1,
    borderColor: Colors.indigoTint,
    backgroundColor: Colors.indigoTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorIconLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorCopy: {
    flex: 1,
    gap: verticalScale(2),
  },
  creatorTitle: {
    fontSize: scale(14),
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  creatorSubtitle: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textSecondary,
    lineHeight: verticalScale(16),
  },
  switchTrack: {
    width: SWITCH_TRACK_WIDTH,
    height: SWITCH_THUMB_SIZE + SWITCH_TRACK_PADDING * 2,
    borderRadius: 999,
    padding: SWITCH_TRACK_PADDING,
    backgroundColor: Colors.borderStrong,
    justifyContent: 'center',
  },
  switchThumb: {
    width: SWITCH_THUMB_SIZE,
    height: SWITCH_THUMB_SIZE,
    borderRadius: SWITCH_THUMB_SIZE / 2,
    backgroundColor: Colors.surface,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 2,
    elevation: 2,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: verticalScale(20),
  },
  disclaimer: {
    fontSize: scale(12),
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: verticalScale(12),
    lineHeight: verticalScale(17),
  },
});

export default styles;
