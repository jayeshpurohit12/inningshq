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

  /* ---------- Full-bleed Dark Indigo Match Result Hero ---------- */
  heroInner: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(14),
    gap: verticalScale(12),
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  stagePill: {
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(3.5),
    borderRadius: 999,
    backgroundColor: Colors.whiteAlpha08,
  },
  stagePillText: {
    fontSize: scale(10),
    fontWeight: '800',
    color: Colors.lime,
    letterSpacing: 0.7,
  },
  heroMetaText: {
    fontSize: scale(11),
    fontWeight: '600',
    color: Colors.whiteAlpha75,
    flexShrink: 1,
  },
  matchupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(10),
  },
  teamCol: {
    flex: 1,
    alignItems: 'center',
    gap: verticalScale(5),
  },
  crestWrap: {
    padding: scale(2.5),
    borderRadius: scale(30),
    borderWidth: 1.5,
    borderColor: Colors.whiteAlpha08,
  },
  crestWinner: {
    borderColor: Colors.lime,
  },
  teamName: {
    fontSize: scale(12.5),
    fontWeight: '800',
    color: Colors.textInverse,
    textAlign: 'center',
  },
  teamScore: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.whiteAlpha82,
    fontVariant: ['tabular-nums'],
  },
  teamScoreWinner: {
    color: Colors.lime,
  },
  teamOvers: {
    fontSize: scale(11),
    fontWeight: '600',
    color: Colors.whiteAlpha60,
    fontVariant: ['tabular-nums'],
    marginTop: -verticalScale(2),
  },
  vsBadge: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(15),
    backgroundColor: Colors.whiteAlpha08,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vsText: {
    fontSize: scale(10),
    fontWeight: '900',
    color: Colors.whiteAlpha75,
  },
  resultStrip: {
    backgroundColor: Colors.lime,
    borderRadius: scale(11),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    alignItems: 'center',
    gap: verticalScale(2),
  },
  resultText: {
    fontSize: scale(13),
    fontWeight: '900',
    color: Colors.indigo,
    textAlign: 'center',
  },
  soText: {
    fontSize: scale(11),
    fontWeight: '700',
    color: Colors.indigoMid,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },

  /* ---------- Segmented TabView ---------- */
  tabBar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabItem: {
    minHeight: moderateScale(42),
    paddingVertical: verticalScale(4),
  },
  tabIndicator: {
    backgroundColor: Colors.indigo,
    height: verticalScale(2.5),
    borderRadius: 999,
  },
  tabLabel: {
    fontSize: scale(12.5),
    fontWeight: '800',
    textTransform: 'none',
    letterSpacing: 0,
  },
  tabContent: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(48),
    gap: verticalScale(14),
  },

  /* ---------- Match Info ---------- */
  sectionTitle: {
    fontSize: scale(12),
    fontWeight: '800',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: verticalScale(8),
    paddingHorizontal: scale(2),
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(12),
    gap: verticalScale(8),
    ...Shadows.card,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  infoText: {
    fontSize: scale(12.5),
    fontWeight: '600',
    color: Colors.textSecondary,
    flexShrink: 1,
  },
  cta: {
    marginTop: verticalScale(2),
  },
});

export default styles;
