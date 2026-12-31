import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: scale(8),
    paddingTop: verticalScale(6),
  },
  col: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  colFirst: {
    flex: 1.18,
  },
  crownWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    backgroundColor: Colors.lime,
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(2.5),
    borderRadius: 999,
    marginBottom: verticalScale(7),
  },
  crownText: {
    fontSize: scale(8.5),
    fontWeight: '900',
    color: Colors.textOnLime,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  crestRingBase: {
    padding: scale(3),
    borderRadius: 999,
    marginBottom: verticalScale(7),
  },
  crestRingFirst: {
    borderWidth: 2,
    borderColor: Colors.lime,
    backgroundColor: Colors.limeAlpha18,
  },
  crestRingSecond: {
    borderWidth: 1.5,
    borderColor: Colors.whiteAlpha60,
    backgroundColor: Colors.whiteAlpha08,
  },
  crestRingThird: {
    borderWidth: 1.5,
    borderColor: Colors.warningSoft,
    backgroundColor: Colors.whiteAlpha08,
  },
  teamName: {
    color: Colors.textInverse,
    fontSize: scale(11.5),
    lineHeight: scale(15),
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: verticalScale(8),
    minHeight: scale(16),
    paddingHorizontal: scale(2),
  },
  teamNameFirst: {
    fontSize: scale(13),
    lineHeight: scale(16.5),
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  step: {
    width: '100%',
    borderTopLeftRadius: scale(12),
    borderTopRightRadius: scale(12),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: verticalScale(10),
    paddingHorizontal: scale(4),
    borderTopWidth: 3,
  },
  stepFirst: {
    height: verticalScale(78),
    backgroundColor: Colors.indigoSoft,
    borderTopColor: Colors.lime,
  },
  stepSecond: {
    height: verticalScale(58),
    backgroundColor: Colors.indigoGrad4,
    borderTopColor: Colors.whiteAlpha75,
  },
  stepThird: {
    height: verticalScale(46),
    backgroundColor: Colors.indigoGrad2,
    borderTopColor: Colors.warning,
  },
  rankNum: {
    fontSize: scale(22),
    fontWeight: '900',
    color: Colors.textInverse,
    fontVariant: ['tabular-nums'],
    lineHeight: scale(24),
  },
  rankNumFirst: {
    fontSize: scale(28),
    color: Colors.lime,
    lineHeight: scale(30),
  },
  rankLabel: {
    fontSize: scale(8.5),
    fontWeight: '800',
    color: Colors.whiteAlpha75,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: verticalScale(2),
  },
  rankLabelFirst: {
    color: Colors.lime,
  },
});

export default styles;
