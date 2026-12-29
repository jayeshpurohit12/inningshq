import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    gap: scale(8),
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(7),
    flexShrink: 1,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  iconBtn: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: Colors.indigoOverlay72,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.whiteAlpha14,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(11),
    paddingVertical: scale(6.5),
    borderRadius: 999,
  },
  statusLive: {
    backgroundColor: Colors.live,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha28,
  },
  statusPaused: {
    backgroundColor: Colors.warning,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha28,
  },
  statusStandby: {
    backgroundColor: Colors.indigoOverlay72,
    borderWidth: 1,
    borderColor: Colors.limeAlpha40,
  },
  statusDot: {
    width: scale(7),
    height: scale(7),
    borderRadius: scale(4),
  },
  statusText: {
    color: Colors.textInverse,
    fontSize: scale(10.5),
    fontWeight: '900',
    letterSpacing: 0.7,
    fontVariant: ['tabular-nums'],
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingHorizontal: scale(9),
    paddingVertical: scale(5.5),
    borderRadius: 999,
    backgroundColor: Colors.indigoOverlay72,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha14,
  },
  presetPillInteractive: {
    paddingRight: scale(7),
  },
  pillText: {
    color: Colors.textInverse,
    fontSize: scale(10),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  thermalBanner: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: scale(5.5),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha22,
  },
  thermalWarn: {
    backgroundColor: Colors.warning,
  },
  thermalCritical: {
    backgroundColor: Colors.live,
  },
  thermalText: {
    color: Colors.textInverse,
    fontSize: scale(10.5),
    fontWeight: '800',
  },
});

export default styles;
