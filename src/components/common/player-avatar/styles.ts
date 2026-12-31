import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';

export const styles = StyleSheet.create({
  root: {
    position: 'relative',
  },
  frame: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringNone: {
    borderWidth: 0,
  },
  ringSubtle: {
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  ringLime: {
    borderWidth: 2,
    borderColor: Colors.lime,
  },
  ringIndigo: {
    borderWidth: 2,
    borderColor: Colors.indigoTint,
  },
  ringWarning: {
    borderWidth: 2,
    borderColor: Colors.warning,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initials: {
    color: Colors.textInverse,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  badgeWrap: {
    position: 'absolute',
    right: -3,
    bottom: -3,
  },
});

export default styles;
