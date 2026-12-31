export const Colors = {
  // Brand core from CREASE mockups
  indigo: '#1B1142',
  indigoDeep: '#120A2F',
  indigoMid: '#281B5E',
  indigoSoft: '#352673',
  indigoTint: '#ECE9F8',
  indigoGrad1: '#1E1449',
  indigoGrad2: '#21164F',
  indigoGrad3: '#241954',
  indigoGrad4: '#281B5E',
  indigoGrad5: '#2D1F69',
  indigoGrad6: '#332473',
  indigoOverlay45: 'rgba(18, 10, 47, 0.45)',
  indigoOverlay72: 'rgba(18, 10, 47, 0.72)',
  indigoOverlay88: 'rgba(18, 10, 47, 0.88)',
  indigoOverlay92: 'rgba(18, 10, 47, 0.92)',

  lime: '#D4FF3F',
  limeDark: '#B8E61E',
  limeText: '#4D7C0F',
  limeSoft: '#F0FFD1',
  limeBorder: '#C3F233',
  limeQualRow: '#F3FCEB',
  limeAlpha14: 'rgba(212,255,63,0.14)',
  limeAlpha18: 'rgba(212,255,63,0.18)',
  limeAlpha40: 'rgba(212,255,63,0.4)',
  limeAlpha45: 'rgba(212,255,63,0.45)',

  // Surfaces & neutrals
  background: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F2F7',
  border: '#E5E7F0',
  borderStrong: '#D0D4E4',
  divider: '#ECEEF5',

  // Translucent white & black
  whiteAlpha08: 'rgba(255,255,255,0.08)',
  whiteAlpha14: 'rgba(255,255,255,0.14)',
  whiteAlpha22: 'rgba(255,255,255,0.22)',
  whiteAlpha28: 'rgba(255,255,255,0.28)',
  whiteAlpha60: 'rgba(255,255,255,0.6)',
  whiteAlpha70: 'rgba(255,255,255,0.7)',
  whiteAlpha72: 'rgba(255,255,255,0.72)',
  whiteAlpha75: 'rgba(255,255,255,0.75)',
  whiteAlpha80: 'rgba(255,255,255,0.8)',
  whiteAlpha82: 'rgba(255,255,255,0.82)',
  black: '#000000',
  blackAlpha40: 'rgba(0,0,0,0.4)',
  blackAlpha58: 'rgba(0,0,0,0.58)',
  blackAlpha65: 'rgba(0,0,0,0.65)',
  blackAlpha72: 'rgba(0,0,0,0.72)',
  blackAlpha92: 'rgba(0,0,0,0.92)',

  // Text
  textPrimary: '#141126',
  textSecondary: '#5A5E75',
  textMuted: '#8B90A6',
  textInverse: '#FFFFFF',
  textOnLime: '#141126',

  // Semantic
  live: '#E53935',
  liveAlpha70: 'rgba(229, 57, 53, 0.7)',
  liveSoft: '#FFEBEB',
  youtube: '#FF0000',
  wicket: '#E11D48',
  wicketSoft: '#FFE4EA',
  wicketBorder: '#FDA4AF',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  info: '#2563EB',
  infoSoft: '#DBEAFE',

  overlay: 'rgba(18, 10, 47, 0.58)',
  overlayDark: 'rgba(10, 7, 26, 0.56)',
  splashBg: '#012931',
  transparent: 'transparent',
} as const;

export const TeamPalettes = [
  { bg: '#1B1142', accent: '#FF8A2B' },
  { bg: '#0E3A66', accent: '#45B7FF' },
  { bg: '#4B1D7A', accent: '#D4FF3F' },
  { bg: '#0F4C4C', accent: '#38E8C6' },
  { bg: '#7A1D2C', accent: '#FFD15C' },
  { bg: '#2B3A67', accent: '#9BF6FF' },
] as const;

export default Colors;
