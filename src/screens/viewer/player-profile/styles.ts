import { StyleSheet } from 'react-native';
import Colors from '../../../constants/Colors';
import {
  moderateScale,
  scale,
  Shadows,
  verticalScale,
} from '../../../constants/Layout';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  backBtn: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  headerText: {
    flex: 1,
  },
  headerEyebrow: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  content: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(40),
    gap: verticalScale(12),
  },

  /* ---------- Dark Indigo Player Hero Card ---------- */
  heroOuter: {
    borderRadius: scale(20),
    overflow: 'hidden',
    backgroundColor: Colors.indigo,
    ...Shadows.card,
  },
  heroInner: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(15),
    gap: verticalScale(14),
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(14),
  },
  heroAvatarRing: {
    padding: scale(3),
    borderRadius: scale(40),
    borderWidth: 1.5,
    borderColor: Colors.limeAlpha45,
  },
  heroInfo: {
    flex: 1,
    gap: verticalScale(3),
  },
  heroName: {
    fontSize: scale(21),
    fontWeight: '900',
    color: Colors.textInverse,
    letterSpacing: -0.3,
  },
  heroTeamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  heroTeam: {
    fontSize: scale(13),
    fontWeight: '700',
    color: Colors.whiteAlpha82,
    flexShrink: 1,
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(6),
    marginTop: verticalScale(4),
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3.5),
    borderRadius: 999,
    backgroundColor: Colors.whiteAlpha08,
  },
  roleChipLime: {
    backgroundColor: Colors.lime,
  },
  roleChipText: {
    fontSize: scale(10.5),
    fontWeight: '800',
    color: Colors.whiteAlpha82,
  },
  roleChipTextDark: {
    color: Colors.indigo,
    fontWeight: '900',
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.whiteAlpha08,
    borderRadius: scale(14),
    paddingVertical: verticalScale(11),
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.textInverse,
    fontVariant: ['tabular-nums'],
  },
  heroStatLime: {
    color: Colors.lime,
  },
  heroStatLabel: {
    fontSize: scale(10),
    fontWeight: '700',
    color: Colors.whiteAlpha60,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 1,
  },
  heroStatDivider: {
    width: 1,
    height: verticalScale(24),
    backgroundColor: Colors.whiteAlpha08,
  },

  /* ---------- Section Cards ---------- */
  card: {
    backgroundColor: Colors.surface,
    borderRadius: scale(18),
    borderWidth: 1,
    borderColor: Colors.border,
    padding: scale(14),
    gap: verticalScale(12),
    ...Shadows.card,
  },
  cardFlush: {
    backgroundColor: Colors.surface,
    borderRadius: scale(18),
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  cardHeaderFlush: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(8),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(11),
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  cardIconBox: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(9),
    backgroundColor: Colors.indigoTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: scale(14.5),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  cardMetaPill: {
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3.5),
    borderRadius: 999,
    backgroundColor: Colors.surfaceMuted,
  },
  cardMetaText: {
    fontSize: scale(10.5),
    fontWeight: '800',
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },

  /* ---------- KPI Grids ---------- */
  kpiRow: {
    flexDirection: 'row',
    gap: scale(8),
  },
  kpiCell: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: scale(12),
    paddingVertical: verticalScale(11),
    paddingHorizontal: scale(4),
  },
  kpiCellHighlight: {
    backgroundColor: Colors.indigo,
  },
  kpiCellSubtle: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.divider,
    paddingVertical: verticalScale(9),
  },
  kpiValue: {
    fontSize: scale(17),
    fontWeight: '900',
    color: Colors.indigo,
    fontVariant: ['tabular-nums'],
  },
  kpiValueHighlight: {
    color: Colors.lime,
  },
  kpiValueSubtle: {
    fontSize: scale(14),
    color: Colors.textPrimary,
  },
  kpiLabel: {
    fontSize: scale(10),
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: verticalScale(2),
  },
  kpiLabelHighlight: {
    color: Colors.whiteAlpha75,
  },

  /* ---------- Boundary / MVP Stacked Bars ---------- */
  barWrap: {
    gap: verticalScale(6),
  },
  barLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  barLabel: {
    fontSize: scale(11.5),
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  barValue: {
    fontSize: scale(11.5),
    fontWeight: '800',
    color: Colors.indigo,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: verticalScale(8),
    borderRadius: 999,
    backgroundColor: Colors.surfaceMuted,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  segIndigo: {
    backgroundColor: Colors.indigo,
  },
  segLime: {
    backgroundColor: Colors.limeDark,
  },
  segSuccess: {
    backgroundColor: Colors.success,
  },
  segMuted: {
    flex: 1,
    backgroundColor: Colors.borderStrong,
  },
  milestoneRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
  },
  milestoneChip: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: 999,
    backgroundColor: Colors.limeSoft,
    borderWidth: 1,
    borderColor: Colors.limeBorder,
  },
  milestoneChipText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.indigo,
    fontVariant: ['tabular-nums'],
  },
  milestoneChipWarn: {
    backgroundColor: Colors.wicketSoft,
    borderColor: Colors.wicketBorder,
  },
  milestoneChipWarnText: {
    color: Colors.wicket,
  },

  /* ---------- MVP Impact Breakdown ---------- */
  mvpHeaderRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: scale(4),
  },
  mvpBig: {
    fontSize: scale(22),
    fontWeight: '900',
    color: Colors.indigo,
    fontVariant: ['tabular-nums'],
  },
  mvpUnit: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.textMuted,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
  },
  legendDot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
  },
  legendText: {
    fontSize: scale(11),
    fontWeight: '700',
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },

  /* ---------- Recent Match Form ---------- */
  formStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
  },
  formPill: {
    width: scale(22),
    height: scale(22),
    borderRadius: scale(7),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.warningSoft,
  },
  formPillW: {
    backgroundColor: Colors.successSoft,
  },
  formPillL: {
    backgroundColor: Colors.wicketSoft,
  },
  formPillText: {
    fontSize: scale(10.5),
    fontWeight: '900',
    color: Colors.warning,
  },
  formPillTextW: {
    color: Colors.success,
  },
  formPillTextL: {
    color: Colors.wicket,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(11),
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  matchRowLast: {
    borderBottomWidth: 0,
  },
  matchRowPressed: {
    backgroundColor: Colors.surfaceMuted,
  },
  matchBody: {
    flex: 1,
    gap: verticalScale(2),
  },
  matchTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  matchOpponent: {
    fontSize: scale(13.5),
    fontWeight: '800',
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  matchStage: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  matchLines: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(10),
  },
  matchPerf: {
    fontSize: scale(11.5),
    fontWeight: '700',
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  matchMvpCol: {
    alignItems: 'flex-end',
    gap: verticalScale(2),
  },
  matchMvp: {
    fontSize: scale(12.5),
    fontWeight: '900',
    color: Colors.indigo,
    fontVariant: ['tabular-nums'],
  },
  matchMvpLbl: {
    fontSize: scale(9.5),
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },

  /* ---------- Empty matches card ---------- */
  emptyMatches: {
    alignItems: 'center',
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(12),
    gap: verticalScale(6),
  },
  emptyIconBox: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(13),
    backgroundColor: Colors.indigoTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: scale(14),
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  emptySub: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: moderateScale(17),
  },
});

export default styles;
