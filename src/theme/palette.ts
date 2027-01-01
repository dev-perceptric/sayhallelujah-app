/* eslint-disable ts-patterns/no-magic-numbers -- color tokens: this file is where the app's light and dark colors live */

/** Colors that change between light and dark mode. */
export const palette = {
  light: {
    page: '#FFFFFF',
    card: '#F8F5F0',
    peach: '#FFEBCF',
    line: '#EBE4D9',
    fieldBg: '#F1ECE4',
    ink: '#1D1A10',
    onInk: '#FFFFFF',
    muted: '#675D4E',
    accentText: '#9A4A00',
    accentSoft: '#FFF0D6',
    danger: '#A33A2A',
    hlYellow: '#FBE7A8',
    hlGreen: '#DCE3C2',
    hlPink: '#F6D3C8',
  },
  dark: {
    page: '#15130D',
    card: '#221F17',
    peach: '#3B2C1B',
    line: '#383227',
    fieldBg: '#2C281F',
    ink: '#F4EEE2',
    onInk: '#15130D',
    muted: '#ABA190',
    accentText: '#FFC766',
    accentSoft: '#3A2D16',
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
  /** Sunrise gold. Words and icons on it use `night`, since white is too faint. */
  accent: '#FFB938',
  halo: '#F2B544',
  night: '#1D1A10',
  scrim: 'rgba(29,26,16,0.45)',
  glass: 'rgba(255,255,255,0.16)',
  tag: 'rgba(29,26,16,0.62)',
} as const;
