import { StyleSheet } from 'react-native';

export const C = {
  bg:     '#080c18',
  bgc:    '#0e1524',
  bgc2:   '#131d32',
  bgh:    '#1a2540',
  gold:   '#c8a84b',
  gl:     '#e8c97a',
  gd:     '#7a6530',
  blue:   '#6d9de8',
  purple: '#b07ef0',
  t:      '#e8e0d0',
  t2:     '#9a9080',
  t3:     '#5a5248',
  bor:    'rgba(200,168,75,0.18)',
  bord:   'rgba(255,255,255,0.07)',
  green:  '#4ade80',
  red:    '#f87171',
  amber:  '#fbbf24',
};

export const TAB_BAR_HEIGHT = 56;

export const S = StyleSheet.create({
  // Layout
  flex1: { flex: 1 },
  row:   { flexDirection: 'row' },
  center: { alignItems: 'center', justifyContent: 'center' },

  // Shared card
  card: {
    backgroundColor: C.bgc,
    borderWidth: 1,
    borderColor: C.bord,
    borderRadius: 11,
    padding: 12,
    marginBottom: 11,
  },
  cardGold: {
    backgroundColor: C.bgc,
    borderWidth: 1,
    borderColor: C.bor,
    borderRadius: 11,
    padding: 12,
    marginBottom: 11,
  },

  // Typography
  serif: { fontFamily: 'NotoSerifJP_600SemiBold' },
  sans:  { fontFamily: 'NotoSansJP_400Regular' },
  sansMd:{ fontFamily: 'NotoSansJP_500Medium' },
  sansBd:{ fontFamily: 'NotoSansJP_700Bold' },

  // Section title
  secttl: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: C.t3,
    marginBottom: 7,
    fontFamily: 'NotoSansJP_400Regular',
  },

  // Input
  input: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: C.bord,
    borderRadius: 7,
    padding: 8,
    fontSize: 13,
    color: C.t,
    fontFamily: 'NotoSansJP_400Regular',
  },

  // Gold button
  btnGold: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: C.gd,
    backgroundColor: 'rgba(200,168,75,0.1)',
  },
  btnGoldTxt: {
    fontSize: 11,
    color: C.gl,
    fontFamily: 'NotoSansJP_400Regular',
  },

  // Primary button
  btnPrimary: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: 9,
    backgroundColor: C.gd,
    alignItems: 'center',
    marginBottom: 11,
  },
  btnPrimaryTxt: {
    fontSize: 14,
    fontWeight: '700',
    color: C.bg,
    fontFamily: 'NotoSerifJP_600SemiBold',
    letterSpacing: 1,
  },

  // Radio button
  rb: {
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: C.bord,
    marginRight: 4,
    marginBottom: 4,
  },
  rbAct: {
    borderColor: C.gd,
    backgroundColor: 'rgba(200,168,75,0.1)',
  },
  rbTxt: { fontSize: 11, color: C.t2, fontFamily: 'NotoSansJP_400Regular' },
  rbTxtAct: { color: C.gl },
});
