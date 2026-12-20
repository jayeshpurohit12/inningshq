import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    backgroundColor: Colors.surface,
    borderRadius: scale(14),
    padding: scale(12),
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: verticalScale(10),
  },
  highlight: {
    backgroundColor: Colors.limeSoft,
    borderColor: Colors.limeBorder,
    borderWidth: 1.5,
  },
  icon: {
    width: scale(28),
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: scale(15),
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: verticalScale(1),
  },
  reason: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginTop: verticalScale(2),
  },
});

export default styles;
