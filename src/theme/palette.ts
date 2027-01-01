/* eslint-disable ts-patterns/no-magic-numbers -- color tokens: this file is where the app's light and dark colors live */

/** Colors that change between light and dark mode. */
export const palette = {
  light: {
    page: '#F8F6FD',
    card: '#FFFFFF',
    peach: '#FFF0D9',
    line: '#E6E0F2',
    fieldBg: '#EEEAF8',
    ink: '#17102B',
    onInk: '#FFFFFF',
    muted: '#655E78',
    accentText: '#5B2BC9',
    accentSoft: '#ECE5FE',
    danger: '#A33A2A',
    hlYellow: '#FBE7A8',
    hlGreen: '#DCE3C2',
    hlPink: '#F6D3C8',
  },
  dark: {
    page: '#0F0A1E',
    card: '#1B1432',
    peach: '#3A2A1A',
    line: '#33294F',
    fieldBg: '#261D44',
    ink: '#F4F0FD',
    onInk: '#0F0A1E',
    muted: '#ABA2C4',
    accentText: '#BFA6FF',
    accentSoft: '#2E2159',
    danger: '#E58A76',
    hlYellow: '#5C4B1C',
    hlGreen: '#3B4527',
    hlPink: '#5B3329',
  },
} as const;

export type Tone = keyof typeof palette.light;
export type Scheme = keyof typeof palette;

/** Colors that look the same in light and dark mode: photo text, brand accents and dark screens. */
export const fixedColors = {
  white: '#FFFFFF',
  accent: '#6D3BE0',
  halo: '#F2B544',
  /** The star in the app icon. */
  gold: '#FFD88A',
  night: '#140C2A',
  scrim: 'rgba(20,12,42,0.45)',
  glass: 'rgba(255,255,255,0.16)',
  tag: 'rgba(20,12,42,0.62)',
} as const;
