import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import { scale, Shadows, verticalScale } from '../../../constants/Layout';

export const styles = StyleSheet.create({
  backdropContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: Colors.overlay,
  },
  modalContainer: {
    backgroundColor: Colors.surface,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(16),
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    borderTopWidth: 1,
    borderColor: Colors.border,
    ...Shadows.strong,
  },
  handleBar: {
    alignSelf: 'center',
    width: scale(36),
    height: verticalScale(4),
    borderRadius: scale(2),
    backgroundColor: Colors.borderStrong,
    marginBottom: verticalScale(14),
  },
  iconCircle: {
    alignSelf: 'center',
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: Colors.indigoTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(12),
  },
  heading: {
    textAlign: 'center',
    fontWeight: '900',
    fontSize: scale(18),
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  modalText: {
    fontWeight: '500',
    fontSize: scale(13.5),
    lineHeight: scale(19),
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: verticalScale(6),
  },
  progressWrap: {
    marginTop: verticalScale(14),
  },
  progressText: {
    fontWeight: '800',
    fontSize: scale(12),
    color: Colors.indigo,
    marginTop: verticalScale(6),
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  errorText: {
    fontWeight: '600',
    fontSize: scale(12),
    color: Colors.wicket,
    textAlign: 'center',
    marginTop: verticalScale(10),
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginTop: verticalScale(20),
  },
  actionBtn: {
    flex: 1,
  },
});

export default styles;
