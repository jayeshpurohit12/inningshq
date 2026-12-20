import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { moderateScale, scale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  base: {
    height: moderateScale(48),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(18),
  },
  lime: {
    backgroundColor: Colors.lime,
  },
  indigo: {
    backgroundColor: Colors.indigo,
  },
  outline: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.indigo,
  },
  danger: {
    backgroundColor: Colors.wicket,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: scale(16),
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});

export const textStyles = StyleSheet.create({
  lime: { color: Colors.textOnLime },
  indigo: { color: Colors.textInverse },
  outline: { color: Colors.indigo },
  danger: { color: Colors.textInverse },
});

export default styles;
