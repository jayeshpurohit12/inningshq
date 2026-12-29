import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.blackAlpha92,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  content: {
    alignItems: 'center',
    gap: scale(10),
  },
  title: {
    color: Colors.whiteAlpha70,
    fontSize: scale(16),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  unlockHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha08,
  },
  hintText: {
    color: Colors.whiteAlpha60,
    fontSize: scale(11.5),
    fontWeight: '600',
  },
});

export default styles;
