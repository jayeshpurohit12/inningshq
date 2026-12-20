import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: scale(16),
    padding: scale(16),
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  highlighted: {
    borderColor: Colors.limeBorder,
    borderWidth: 2,
    backgroundColor: Colors.limeSoft,
  },
});

export default styles;
