import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';

export const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.splashBg,
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.splashBg,
  },
});

export default styles;
