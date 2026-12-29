import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

const GUIDE_LEN = scale(20);
const GUIDE_THICK = 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: Colors.black,
    overflow: 'hidden',
  },
  fallback: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(84),
    gap: scale(8),
    overflow: 'hidden',
  },
  guidesWrap: {
    position: 'absolute',
    top: scale(12),
    bottom: scale(12),
    left: scale(12),
    right: scale(12),
  },
  corner: {
    position: 'absolute',
    width: GUIDE_LEN,
    height: GUIDE_LEN,
    borderColor: Colors.limeAlpha45,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: GUIDE_THICK,
    borderLeftWidth: GUIDE_THICK,
    borderTopLeftRadius: scale(4),
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: GUIDE_THICK,
    borderRightWidth: GUIDE_THICK,
    borderTopRightRadius: scale(4),
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: GUIDE_THICK,
    borderLeftWidth: GUIDE_THICK,
    borderBottomLeftRadius: scale(4),
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: GUIDE_THICK,
    borderRightWidth: GUIDE_THICK,
    borderBottomRightRadius: scale(4),
  },
  studioIconRing: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(32),
    backgroundColor: Colors.limeAlpha14,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scale(2),
  },
  studioIconInner: {
    width: scale(46),
    height: scale(46),
    borderRadius: scale(23),
    backgroundColor: Colors.indigoDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackTitle: {
    fontSize: scale(15),
    fontWeight: '900',
    color: Colors.textInverse,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  fallbackSub: {
    fontSize: scale(11),
    fontWeight: '500',
    color: Colors.whiteAlpha70,
    textAlign: 'center',
    lineHeight: scale(15.5),
    maxWidth: scale(360),
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: scale(5),
    borderRadius: 999,
    backgroundColor: Colors.whiteAlpha08,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
    marginTop: scale(4),
  },
  fallbackMeta: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.lime,
    letterSpacing: 0.4,
  },
});

export default styles;
