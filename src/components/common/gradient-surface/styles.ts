import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';

export const styles = StyleSheet.create({
  outer: {
    width: '100%',
    backgroundColor: Colors.indigo,
  },
  inner: {
    width: '100%',
  },
  pressed: {
    opacity: 0.92,
  },
});

export default styles;
