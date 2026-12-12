/* eslint-disable ts-patterns/no-magic-numbers -- design tokens: this file is where the app's named sizes live */
import type { TextStyle } from 'react-native';

/** Brand colors. Matches brand/tokens.json. */
export const colors = {
  cream: '#F8F3EA',
  peach: '#FFE6C7',
  white: '#FFFFFF',
  line: '#E6D9C4',
  fieldBg: '#EFE6D6',
  ink: '#1D1A10',
  muted: '#675D4E',
  sage: '#8F9C6A',
  sageText: '#5B6838',
  sageSoft: '#E3E7CF',
  halo: '#F2B544',
  night: '#1D1A10',
  danger: '#A33A2A',
  scrim: 'rgba(29,26,16,0.45)',
  glass: 'rgba(255,255,255,0.16)',
  hlYellow: '#FBE7A8',
  hlGreen: '#DCE3C2',
  hlPink: '#F6D3C8',
} as const;

/** Font family names. Loaded in the root layout from assets/fonts. */
export const fonts = {
  serifLight: 'Boska-Light',
  serifLightItalic: 'Boska-LightItalic',
  serif: 'Boska-Regular',
  serifItalic: 'Boska-Italic',
  sansLight: 'Switzer-Light',
  sans: 'Switzer-Regular',
  sansMedium: 'Switzer-Medium',
  sansSemibold: 'Switzer-Semibold',
} as const;

export const fontFiles = {
  [fonts.serifLight]: require('@/assets/fonts/Boska-Light.ttf'),
  [fonts.serifLightItalic]: require('@/assets/fonts/Boska-LightItalic.ttf'),
  [fonts.serif]: require('@/assets/fonts/Boska-Regular.ttf'),
  [fonts.serifItalic]: require('@/assets/fonts/Boska-Italic.ttf'),
  [fonts.sansLight]: require('@/assets/fonts/Switzer-Light.ttf'),
  [fonts.sans]: require('@/assets/fonts/Switzer-Regular.ttf'),
  [fonts.sansMedium]: require('@/assets/fonts/Switzer-Medium.ttf'),
  [fonts.sansSemibold]: require('@/assets/fonts/Switzer-Semibold.ttf'),
};

export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 48 } as const;
export const radius = { xs: 8, sm: 12, md: 20, lg: 28, pill: 999 } as const;

/** Fixed component sizes, in points. */
export const size = {
  hairline: 1,
  border: 1.5,
  touch: 44,
  button: 52,
  chip: 36,
  icon: 20,
  iconSmall: 14,
  iconLarge: 26,
  avatar: 34,
  day: 36,
  thumb: 56,
  play: 44,
  playLarge: 76,
  progress: 4,
  swatch: 36,
  tileWidth: 150,
  tileHeight: 190,
  category: 88,
  banner: 104,
  verseCard: 180,
  planHeader: 300,
  sparkle: 64,
  maxText: 1.4,
} as const;

/** Opacity steps. */
export const alpha = { faint: 0.55, soft: 0.8, pressed: 0.7, glass: 0.16 } as const;

/** Text styles. Sizes follow the iOS text style scale and grow with Dynamic Type. */
export const type = {
  display: { fontFamily: fonts.serifLight, fontSize: 44, lineHeight: 46 },
  largeTitle: { fontFamily: fonts.serifLight, fontSize: 34, lineHeight: 38 },
  title: { fontFamily: fonts.serifLight, fontSize: 28, lineHeight: 32 },
  verse: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 28 },
  reading: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 32 },
  quote: { fontFamily: fonts.serifLightItalic, fontSize: 19, lineHeight: 25 },
  headline: { fontFamily: fonts.sansMedium, fontSize: 17, lineHeight: 22 },
  title3: { fontFamily: fonts.sansMedium, fontSize: 20, lineHeight: 25 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 23 },
  callout: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21 },
  sub: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 19 },
  caption: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: fonts.sansSemibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.9, textTransform: 'uppercase' },
  button: { fontFamily: fonts.sansMedium, fontSize: 16, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

/** Shared native stack header look: cream bar, serif large title. */
export const stackHeader = {
  headerShadowVisible: false,
  headerLargeTitleShadowVisible: false,
  headerStyle: { backgroundColor: colors.cream },
  headerLargeStyle: { backgroundColor: colors.cream },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontFamily: fonts.sansMedium, fontSize: 17, color: colors.ink },
  headerLargeTitleStyle: { fontFamily: fonts.serifLight, fontSize: 36, color: colors.ink },
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: colors.cream },
};

/** Verse highlight swatches, keyed by the stored highlight name. */
export const highlightColors = {
  yellow: colors.hlYellow,
  green: colors.hlGreen,
  pink: colors.hlPink,
} as const;
