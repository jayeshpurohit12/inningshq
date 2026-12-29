import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale, verticalScale } from '../../../../constants/Layout';

export const SWITCH_TRACK_WIDTH = scale(46);
export const SWITCH_TRACK_PADDING = scale(3);
export const SWITCH_THUMB_SIZE = scale(20);
export const SWITCH_THUMB_TRAVEL =
  SWITCH_TRACK_WIDTH - SWITCH_TRACK_PADDING * 2 - SWITCH_THUMB_SIZE;

const styles = StyleSheet.create({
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
});

export default styles;
