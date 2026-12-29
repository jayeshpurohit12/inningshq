import { StyleSheet } from 'react-native';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: scale(14),
  },
  sheet: {
    width: '100%',
    maxWidth: scale(490),
    maxHeight: '94%',
    backgroundColor: Colors.surface,
    borderRadius: scale(22),
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: scale(18),
    paddingVertical: scale(14),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: scale(10),
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    marginBottom: scale(10),
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  headerIconBadge: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(12),
    backgroundColor: Colors.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: scale(15),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: scale(10.5),
    fontWeight: '600',
    color: Colors.textMuted,
  },
  closeBtn: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(15),
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: scale(12),
  },
  section: {
    gap: scale(6),
  },
  label: {
    fontSize: scale(11.5),
    fontWeight: '800',
    color: Colors.textPrimary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
  },
  hint: {
    fontSize: scale(10.5),
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(12),
    paddingVertical: scale(7),
    borderRadius: scale(10),
    backgroundColor: Colors.successSoft,
  },
  savedText: {
    fontSize: scale(11.5),
    fontWeight: '800',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  clearText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.live,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    borderRadius: scale(12),
    paddingHorizontal: scale(10),
    backgroundColor: Colors.surfaceMuted,
  },
  input: {
    flex: 1,
    paddingVertical: scale(8.5),
    fontSize: scale(12.5),
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  watchInput: {
    paddingLeft: scale(8),
  },
  presetDisabled: {
    opacity: 0.55,
  },
  eyeBtn: {
    padding: scale(6),
  },
  errorText: {
    fontSize: scale(11),
    fontWeight: '700',
    color: Colors.live,
  },
  presetRow: {
    flexDirection: 'row',
    gap: scale(10),
  },
  presetCard: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: scale(14),
    padding: scale(10),
    backgroundColor: Colors.surfaceMuted,
    gap: scale(3),
  },
  presetCardActive: {
    backgroundColor: Colors.indigo,
    borderColor: Colors.indigo,
  },
  presetTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(6),
  },
  presetTitle: {
    fontSize: scale(12.5),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  presetTitleActive: {
    color: Colors.lime,
  },
  presetBadge: {
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: 999,
  },
  badgeCool: {
    backgroundColor: Colors.successSoft,
  },
  badgeHeat: {
    backgroundColor: Colors.warningSoft,
  },
  presetBadgeText: {
    fontSize: scale(8.5),
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  badgeCoolText: {
    color: Colors.success,
  },
  badgeHeatText: {
    color: Colors.warning,
  },
  presetSub: {
    fontSize: scale(10),
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  presetSubActive: {
    color: Colors.whiteAlpha80,
  },
  warnBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    backgroundColor: Colors.warningSoft,
    borderRadius: scale(10),
    padding: scale(8.5),
  },
  warnText: {
    flex: 1,
    fontSize: scale(10.5),
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: scale(14.5),
  },
  actions: {
    flexDirection: 'row',
    gap: scale(10),
    marginTop: scale(2),
  },
  flex: {
    flex: 1,
  },
});

export default styles;
