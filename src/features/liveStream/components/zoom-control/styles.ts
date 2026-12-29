import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(7),
    paddingVertical: scale(4),
    borderRadius: 999,
    backgroundColor: Colors.indigoOverlay72,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha14,
  },
  slider: {
    width: scale(86),
    height: scale(22),
  },
  btn: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(12),
    backgroundColor: Colors.whiteAlpha08,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.32,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.92 }],
  },
  label: {
    minWidth: scale(30),
    textAlign: 'center',
    color: Colors.lime,
    fontSize: scale(10),
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
});

export default styles;
