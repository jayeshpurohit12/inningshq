import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

const styles = StyleSheet.create({
  rail: {
    alignItems: 'center',
    gap: scale(4),
    padding: scale(5),
    borderRadius: scale(20),
    backgroundColor: Colors.indigoOverlay72,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha14,
  },
  railBtn: {
    width: scale(44),
    paddingVertical: scale(5.5),
    borderRadius: scale(14),
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(1.5),
  },
  railBtnActive: {
    backgroundColor: Colors.limeAlpha18,
  },
  railBtnDanger: {
    backgroundColor: Colors.live,
  },
  railLabel: {
    fontSize: scale(8.5),
    fontWeight: '700',
    color: Colors.whiteAlpha82,
    letterSpacing: 0.1,
  },
  railLabelActive: {
    color: Colors.lime,
  },
  shutterWrap: {
    alignItems: 'center',
    gap: scale(5),
  },
  shutterRing: {
    width: scale(66),
    height: scale(66),
    borderRadius: scale(33),
    borderWidth: 3,
    padding: scale(4),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.indigoOverlay45,
  },
  shutterRingReady: {
    borderColor: Colors.limeAlpha45,
  },
  shutterRingLive: {
    borderColor: Colors.liveAlpha70,
  },
  shutterCore: {
    width: '100%',
    height: '100%',
    borderRadius: scale(28),
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCoreReady: {
    backgroundColor: Colors.lime,
  },
  shutterCoreLive: {
    backgroundColor: Colors.live,
  },
  shutterLabel: {
    fontSize: scale(10.5),
    fontWeight: '900',
    color: Colors.lime,
    letterSpacing: 0.3,
    textShadowColor: Colors.blackAlpha65,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  shutterLabelLive: {
    color: Colors.textInverse,
  },
  busy: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.76,
    transform: [{ scale: 0.94 }],
  },
});

export default styles;
