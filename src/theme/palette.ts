/* eslint-disable ts-patterns/no-magic-numbers -- color tokens: this file is where the app's light and dark colors live */

/** Colors that change between light and dark mode. Matches brand/tokens.json for light. */
export const palette = {
  light: {
    cream: '#F8F3EA',
    card: '#FFFFFF',
    peach: '#FFE6C7',
    line: '#E6D9C4',
    fieldBg: '#EFE6D6',
    ink: '#1D1A10',
    onInk: '#FFFFFF',
    muted: '#675D4E',
    sageText: '#5B6838',
    sageSoft: '#E3E7CF',
    danger: '#A33A2A',
    hlYellow: '#FBE7A8',
    hlGreen: '#DCE3C2',
    hlPink: '#F6D3C8',
  },
  dark: {
    cream: '#15130D',
    card: '#221F17',
    peach: '#3B2C1B',
    line: '#383227',
    fieldBg: '#2C281F',
    ink: '#F4EEE2',
    onInk: '#15130D',
    muted: '#ABA190',
    sageText: '#B9C691',
    sageSoft: '#2E3422',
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
  sage: '#8F9C6A',
  halo: '#F2B544',
  night: '#1D1A10',
  scrim: 'rgba(29,26,16,0.45)',
  glass: 'rgba(255,255,255,0.16)',
  tag: 'rgba(29,26,16,0.62)',
  moteCore: 'rgba(255,250,236,0.95)',
  moteGlow: 'rgba(255,228,170,0.85)',
} as const;
