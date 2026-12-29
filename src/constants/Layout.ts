import { Dimensions, Platform } from 'react-native';
import Colors from './Colors';

const { width, height } = Dimensions.get('window');

const guidelineBaseWidth = 360;
const guidelineBaseHeight = 640;

const scale = (size: number) => {
  'worklet';

  return (width / guidelineBaseWidth) * size;
};

const verticalScale = (size: number) => (height / guidelineBaseHeight) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: Colors.indigo,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    android: { elevation: 2 },
    default: {},
  }),
  strong: Platform.select({
    ios: {
      shadowColor: Colors.indigo,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 18,
    },
    android: { elevation: 5 },
    default: {},
  }),
} as const;

export { scale, verticalScale, moderateScale, width, height, Shadows };
