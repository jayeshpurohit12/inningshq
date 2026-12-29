import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.black,
    justifyContent: 'center',
  },
  zoomAnchor: {
    position: 'absolute',
    alignSelf: 'center',
  },
  leftRail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  rightRail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  errorBanner: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    maxWidth: '68%',
    paddingHorizontal: scale(12),
    paddingVertical: scale(7),
    borderRadius: 999,
    backgroundColor: Colors.indigoOverlay88,
    borderWidth: 1,
    borderColor: Colors.live,
  },
  errorText: {
    flex: 1,
    color: Colors.textInverse,
    fontSize: scale(11),
    fontWeight: '700',
  },
  pausedBannerWrap: {
    position: 'absolute',
    bottom: scale(12),
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pausedBanner: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(9),
    borderRadius: 999,
    backgroundColor: Colors.indigoOverlay88,
    borderWidth: 1,
    borderColor: Colors.warning,
  },
  pausedBannerText: {
    color: Colors.textInverse,
    fontSize: scale(11.5),
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});

export default styles;
