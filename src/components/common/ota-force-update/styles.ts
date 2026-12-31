import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  indicatorStyle: {
    display: 'none',
  },
  handleStyle: {
    padding: 0,
  },
  bottomSheetStyle: {
    marginHorizontal: scale(14),
  },
  backgroundDownloading: {
    backgroundColor: Colors.indigoDeep,
    borderRadius: scale(22),
    borderWidth: 1,
    borderColor: Colors.indigoSoft,
    ...Shadows.strong,
  },
  backgroundRestarting: {
    backgroundColor: Colors.indigo,
    borderRadius: scale(22),
    borderWidth: 1.5,
    borderColor: Colors.lime,
    ...Shadows.strong,
  },
  backgroundError: {
    backgroundColor: Colors.surface,
    borderRadius: scale(22),
    borderWidth: 1.5,
    borderColor: Colors.wicketBorder,
    ...Shadows.strong,
  },
  container: {
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(11),
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(10),
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    gap: scale(10),
  },
  iconCircleDownloading: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: Colors.limeAlpha18,
    borderWidth: 1,
    borderColor: Colors.limeAlpha45,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconCircleRestarting: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: Colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconCircleError: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: Colors.wicketSoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
  },
  titleDownloading: {
    fontWeight: '800',
    fontSize: scale(13),
    color: Colors.textInverse,
  },
  titleRestarting: {
    fontWeight: '800',
    fontSize: scale(13),
    color: Colors.lime,
  },
  titleError: {
    fontWeight: '800',
    fontSize: scale(13),
    color: Colors.wicket,
  },
  subtitle: {
    fontWeight: '500',
    fontSize: scale(11),
    color: Colors.whiteAlpha72,
    marginTop: scale(1.5),
  },
  subtitleError: {
    fontWeight: '500',
    fontSize: scale(11),
    color: Colors.textSecondary,
    marginTop: scale(1.5),
  },
  percentPill: {
    backgroundColor: Colors.limeAlpha18,
    borderWidth: 1,
    borderColor: Colors.limeAlpha45,
    borderRadius: scale(50),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    flexShrink: 0,
  },
  percentText: {
    fontWeight: '800',
    fontSize: scale(11),
    color: Colors.lime,
    fontVariant: ['tabular-nums'],
  },
  retryButton: {
    backgroundColor: Colors.wicket,
    borderRadius: scale(50),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(6),
    minHeight: scale(34),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  retryText: {
    fontWeight: '800',
    fontSize: scale(11.5),
    color: Colors.textInverse,
  },
  progressContainer: {
    marginTop: verticalScale(9),
  },
});

export default styles;
