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
  stageOuter: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: Colors.indigoDeep,
  },
  stageInner: {
    paddingHorizontal: scale(14),
    paddingBottom: verticalScale(36),
    alignItems: 'center',
    position: 'relative',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(10),
    paddingHorizontal: scale(2),
    gap: scale(12),
  },
  navBtn: {
    width: scale(38),
    height: scale(38),
    borderRadius: scale(19),
    backgroundColor: Colors.whiteAlpha14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnPressed: {
    opacity: 0.72,
  },
  navTitleWrap: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },
  navEyebrow: {
    fontSize: scale(9.5),
    fontWeight: '800',
    color: Colors.whiteAlpha60,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  navTitle: {
    fontSize: scale(16),
    fontWeight: '900',
    color: Colors.textInverse,
    letterSpacing: -0.2,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: scale(6),
    marginTop: verticalScale(12),
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    backgroundColor: Colors.whiteAlpha08,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha14,
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3.5),
    borderRadius: 999,
  },
  metaChipText: {
    fontSize: scale(10.5),
    fontWeight: '700',
    color: Colors.whiteAlpha82,
  },
  body: {
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(40),
    marginTop: -verticalScale(18),
    gap: verticalScale(18),
  },
  actionsWrap: {
    gap: verticalScale(10),
    marginTop: verticalScale(2),
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(7),
    height: moderateScale(46),
    borderRadius: scale(14),
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    backgroundColor: Colors.surface,
    ...Shadows.card,
  },
  secondaryBtnPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  secondaryBtnText: {
    fontSize: scale(14),
    fontWeight: '800',
    color: Colors.indigo,
  },
  loadingHeader: {
    backgroundColor: Colors.surface,
  },
});

export default styles;
