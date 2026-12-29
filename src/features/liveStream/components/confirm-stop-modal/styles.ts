import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: scale(20),
  },
  card: {
    width: '100%',
    maxWidth: scale(380),
    backgroundColor: Colors.surface,
    borderRadius: scale(22),
    borderWidth: 1,
    borderColor: Colors.border,
    padding: scale(20),
    alignItems: 'center',
    gap: scale(10),
  },
  iconCircle: {
    width: scale(46),
    height: scale(46),
    borderRadius: scale(23),
    backgroundColor: Colors.liveSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: scale(17),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  body: {
    fontSize: scale(12.5),
    fontWeight: '500',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: scale(18),
  },
  actions: {
    flexDirection: 'row',
    gap: scale(10),
    width: '100%',
    marginTop: scale(6),
  },
  flex: {
    flex: 1,
  },
});

export default styles;
