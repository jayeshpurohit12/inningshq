import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlayDark,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: Colors.surface,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    paddingHorizontal: scale(18),
    paddingTop: verticalScale(10),
  },
  handle: {
    width: scale(38),
    height: 4,
    borderRadius: 999,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: verticalScale(12),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(14),
  },
  headerText: {
    flex: 1,
    paddingRight: scale(12),
  },
  title: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: verticalScale(12),
    paddingBottom: verticalScale(12),
  },
  field: {
    gap: verticalScale(5),
  },
  label: {
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  input: {
    height: verticalScale(46),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: scale(13),
    fontSize: scale(14),
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  twoCol: {
    flexDirection: 'row',
    gap: scale(10),
  },
  half: {
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(8),
    padding: scale(11),
    borderRadius: scale(12),
    backgroundColor: Colors.indigoTint,
  },
  infoText: {
    flex: 1,
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.indigo,
    lineHeight: scale(17),
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(8),
    padding: scale(11),
    borderRadius: scale(12),
    backgroundColor: Colors.liveSoft,
  },
  errorText: {
    flex: 1,
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.live,
    lineHeight: scale(17),
  },
  footer: {
    paddingTop: verticalScale(8),
  },
});

export default styles;
