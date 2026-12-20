import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(32),
    maxHeight: '70%',
  },
  handle: {
    alignSelf: 'center',
    width: scale(44),
    height: verticalScale(4),
    borderRadius: scale(2),
    backgroundColor: Colors.borderStrong,
    marginBottom: verticalScale(14),
  },
  title: {
    fontSize: scale(18),
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: verticalScale(12),
  },
  list: {
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(14),
    borderRadius: scale(12),
    marginBottom: verticalScale(6),
    backgroundColor: Colors.surfaceMuted,
  },
  rowSelected: {
    backgroundColor: Colors.limeSoft,
    borderWidth: 1.5,
    borderColor: Colors.limeBorder,
  },
  rowText: {
    flex: 1,
  },
  label: {
    fontSize: scale(15),
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  labelSelected: {
    color: Colors.indigo,
  },
  subtitle: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    marginTop: verticalScale(2),
  },
  check: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.indigo,
  },
});

export default styles;
