import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { moderateScale, scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  /* ---------- Shared full-bleed wrapper ---------- */
  stageOuter: {
    width: '100%',
    backgroundColor: Colors.indigoDeep,
  },

  /* ---------- No-video compact scoreboard mode ---------- */
  scoreStage: {
    width: '100%',
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(14),
    gap: verticalScale(12),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: scale(8),
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    backgroundColor: Colors.whiteAlpha08,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: 999,
  },
  liveDot: {
    width: scale(6.5),
    height: scale(6.5),
    borderRadius: scale(4),
    backgroundColor: Colors.warning,
  },
  liveDotOn: {
    backgroundColor: Colors.live,
  },
  liveText: {
    color: Colors.textInverse,
    fontSize: scale(10),
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  rightPill: {
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3.5),
    borderRadius: 999,
    backgroundColor: Colors.whiteAlpha08,
  },
  rightPillLime: {
    backgroundColor: Colors.lime,
  },
  rightPillText: {
    fontSize: scale(10.5),
    fontWeight: '800',
    color: Colors.whiteAlpha82,
    fontVariant: ['tabular-nums'],
  },
  rightPillTextDark: {
    color: Colors.indigo,
    fontWeight: '900',
  },
  scoreMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  scoreCenter: {
    flex: 1,
  },
  teamName: {
    fontSize: scale(13),
    fontWeight: '700',
    color: Colors.whiteAlpha82,
  },
  scoreLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: scale(8),
    marginTop: 1,
  },
  bigScore: {
    fontSize: scale(34),
    fontWeight: '900',
    color: Colors.textInverse,
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  oversInline: {
    fontSize: scale(14.5),
    fontWeight: '800',
    color: Colors.lime,
    fontVariant: ['tabular-nums'],
  },
  subLine: {
    fontSize: scale(11.5),
    fontWeight: '600',
    color: Colors.whiteAlpha70,
    marginTop: 1,
  },
  eventChip: {
    minWidth: scale(72),
    borderRadius: scale(14),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(9),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.lime,
  },
  eventChipWicket: {
    backgroundColor: Colors.wicket,
  },
  eventChipOver: {
    backgroundColor: Colors.whiteAlpha08,
    borderWidth: 1,
    borderColor: Colors.limeAlpha45,
  },
  eventLabel: {
    fontSize: scale(16),
    fontWeight: '900',
    color: Colors.indigo,
    letterSpacing: 0.4,
  },
  eventLabelLight: {
    color: Colors.textInverse,
  },
  eventLabelLime: {
    color: Colors.lime,
  },
  eventDetail: {
    fontSize: scale(10.5),
    fontWeight: '700',
    color: Colors.indigoMid,
    marginTop: 1,
    textAlign: 'center',
  },
  eventDetailLight: {
    color: Colors.whiteAlpha82,
  },
  creaseStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(10),
    backgroundColor: Colors.whiteAlpha08,
    borderRadius: scale(10),
    paddingHorizontal: scale(11),
    paddingVertical: verticalScale(7),
  },
  creaseItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
  },
  creaseLabel: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.whiteAlpha60,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  creaseValue: {
    flexShrink: 1,
    fontSize: scale(11.5),
    fontWeight: '700',
    color: Colors.textInverse,
  },
  creaseDivider: {
    width: 1,
    height: verticalScale(14),
    backgroundColor: Colors.whiteAlpha08,
  },

  /* ---------- Live TV YouTube 16:9 player + bottom broadcast bar ---------- */
  playerFrame: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: Colors.indigoDeep,
    position: 'relative',
    overflow: 'hidden',
  },
  webView: {
    flex: 1,
    backgroundColor: Colors.indigoDeep,
  },
  topOverlay: {
    position: 'absolute',
    top: verticalScale(8),
    left: scale(10),
    right: scale(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    backgroundColor: Colors.indigoOverlay92,
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(3.5),
    borderRadius: 999,
  },
  syncBadgeText: {
    color: Colors.textInverse,
    fontSize: scale(9.5),
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  ytBtn: {
    backgroundColor: Colors.youtube,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(4),
    borderRadius: scale(7),
  },
  ytBtnPressed: {
    opacity: 0.85,
  },
  ytText: {
    color: Colors.textInverse,
    fontSize: scale(10.5),
    fontWeight: '800',
  },
  bottomOverlay: {
    position: 'absolute',
    left: scale(8),
    right: scale(8),
    bottom: verticalScale(8),
    gap: verticalScale(5),
  },
  popupRow: {
    alignItems: 'center',
  },
  tvPopup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    backgroundColor: Colors.lime,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: Colors.whiteAlpha08,
  },
  tvPopupWicket: {
    backgroundColor: Colors.wicket,
  },
  tvPopupOver: {
    backgroundColor: Colors.indigoOverlay92,
    borderColor: Colors.limeAlpha45,
  },
  tvPopupLabel: {
    fontSize: scale(11.5),
    fontWeight: '900',
    color: Colors.indigo,
    letterSpacing: 0.5,
  },
  tvPopupDetail: {
    fontSize: scale(10.5),
    fontWeight: '700',
    color: Colors.indigoMid,
  },
  tvPopupTextLight: {
    color: Colors.textInverse,
  },
  tvPopupTextLime: {
    color: Colors.lime,
  },
  tvBar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: Colors.indigoOverlay92,
    borderRadius: scale(9),
    borderWidth: 1,
    borderColor: Colors.limeAlpha45,
    overflow: 'hidden',
  },
  tvLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(7),
    backgroundColor: Colors.indigo,
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(6),
  },
  tvScoreBlock: {
    justifyContent: 'center',
  },
  tvScoreLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: scale(5),
  },
  tvTeam: {
    color: Colors.lime,
    fontSize: scale(11),
    fontWeight: '900',
  },
  tvScore: {
    color: Colors.textInverse,
    fontSize: scale(14),
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  tvOvers: {
    color: Colors.whiteAlpha75,
    fontSize: scale(10),
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  tvRight: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(5),
    borderLeftWidth: 1,
    borderLeftColor: Colors.whiteAlpha08,
    gap: verticalScale(2),
  },
  tvMetaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(6),
  },
  tvBatterPrimary: {
    flexShrink: 1,
    color: Colors.textInverse,
    fontSize: scale(10.5),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  tvBatterSecondary: {
    flexShrink: 1,
    color: Colors.whiteAlpha75,
    fontSize: scale(10),
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  tvBowler: {
    flexShrink: 1,
    color: Colors.whiteAlpha80,
    fontSize: scale(10),
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  tvRate: {
    color: Colors.lime,
    fontSize: scale(10),
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  tvRateWicket: {
    color: Colors.wicketBorder,
  },

  /* ---------- Fallback card if YouTube disables embedding ---------- */
  videoStage: {
    width: '100%',
    minHeight: moderateScale(156),
    justifyContent: 'space-between',
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(12),
    gap: verticalScale(12),
  },
  fallbackCenter: {
    alignItems: 'center',
    gap: verticalScale(6),
    paddingVertical: verticalScale(6),
  },
  fallbackText: {
    color: Colors.whiteAlpha75,
    fontSize: scale(12),
    fontWeight: '600',
    textAlign: 'center',
  },
  fallbackBtn: {
    backgroundColor: Colors.youtube,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(7),
    borderRadius: scale(9),
  },
  fallbackBtnText: {
    color: Colors.textInverse,
    fontSize: scale(12),
    fontWeight: '800',
  },
});

export default styles;
