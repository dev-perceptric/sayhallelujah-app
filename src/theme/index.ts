/* eslint-disable ts-patterns/no-magic-numbers -- design tokens: this file is where the app's named sizes live */
import type { TextStyle } from 'react-native';

import { toneColor } from './dynamic';
import { fixedColors } from './palette';

export { palette, type Scheme } from './palette';

/**
 * App colors. Most follow light and dark mode. `white`, `sage`, `night` and the glass and scrim
 * colors stay the same, for text on photos and for the dark player screens.
 */
export const colors = {
  ...fixedColors,
  cream: toneColor('cream'),
  /** Raised surfaces such as cards and sheets: white in light mode. */
  card: toneColor('card'),
  peach: toneColor('peach'),
  line: toneColor('line'),
  fieldBg: toneColor('fieldBg'),
  ink: toneColor('ink'),
  /** Text and icons on an ink or sage-text fill. */
  onInk: toneColor('onInk'),
  muted: toneColor('muted'),
  sageText: toneColor('sageText'),
  sageSoft: toneColor('sageSoft'),
  danger: toneColor('danger'),
  hlYellow: toneColor('hlYellow'),
  hlGreen: toneColor('hlGreen'),
  hlPink: toneColor('hlPink'),
};

/** Font family names. One family, Plus Jakarta Sans, loaded in the root layout. */
export const fonts = {
  heading: 'PlusJakartaSans-Bold',
  reading: 'PlusJakartaSans-Medium',
  sansLight: 'PlusJakartaSans-Light',
  sans: 'PlusJakartaSans-Regular',
  sansMedium: 'PlusJakartaSans-Medium',
  sansSemibold: 'PlusJakartaSans-SemiBold',
  /** Handwriting, for the blessing cards only. */
  script: 'DancingScript-SemiBold',
} as const;

export const fontFiles = {
  [fonts.heading]: require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
  [fonts.sansLight]: require('@expo-google-fonts/plus-jakarta-sans/300Light/PlusJakartaSans_300Light.ttf'),
  [fonts.sans]: require('@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf'),
  [fonts.sansMedium]: require('@expo-google-fonts/plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf'),
  [fonts.sansSemibold]: require('@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf'),
  [fonts.script]: require('@expo-google-fonts/dancing-script/600SemiBold/DancingScript_600SemiBold.ttf'),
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
  face: 24,
  faceLarge: 112,
  day: 36,
  thumb: 56,
  play: 44,
  playLarge: 76,
  progress: 4,
  swatch: 36,
  tileWidth: 150,
  tileHeight: 190,
  category: 88,
  step: 84,
  verseMin: 130,
  banner: 104,
  verseCard: 180,
  planHeader: 300,
  sparkle: 64,
  maxText: 1.4,
} as const;

/** Motion tokens. Springs never overshoot; loops are slow so they feel calm. */
export const motion = {
  pressScale: 0.98,
  press: { mass: 0.4, damping: 18, stiffness: 320 },
  soft: { mass: 0.6, damping: 20, stiffness: 180 },
  pop: { mass: 0.5, damping: 14, stiffness: 260 },
  fast: 160,
  base: 300,
  slow: 600,
  drift: 40000,
  breathe: 1800,
  confetti: 4200,
} as const;

/** Sky colors through the day, laid over the home photo. Hours, then a soft wash for each. */
export const sky = {
  hours: [0, 5, 7, 10, 14, 17, 19, 21, 24],
  colors: [
    'rgba(28,36,82,0.42)',
    'rgba(70,52,110,0.34)',
    'rgba(255,150,120,0.30)',
    'rgba(255,214,150,0.20)',
    'rgba(255,240,210,0.08)',
    'rgba(255,170,80,0.28)',
    'rgba(190,90,120,0.32)',
    'rgba(52,44,110,0.38)',
    'rgba(28,36,82,0.42)',
  ],
};

/** Opacity steps. */
export const alpha = { faint: 0.55, soft: 0.8, pressed: 0.7, glass: 0.16, shadow: 0.08 } as const;

/** Text styles. Sizes follow the iOS text style scale and grow with Dynamic Type. */
export const type = {
  display: { fontFamily: fonts.heading, fontSize: 42, lineHeight: 46, letterSpacing: -0.8 },
  largeTitle: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 38, letterSpacing: -0.6 },
  title: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 32, letterSpacing: -0.4 },
  verse: { fontFamily: fonts.reading, fontSize: 20, lineHeight: 29 },
  reading: { fontFamily: fonts.sans, fontSize: 19, lineHeight: 31 },
  /** For a page of Scripture, where the lines need more room. */
  scripture: { fontFamily: fonts.sans, fontSize: 19, lineHeight: 35 },
  quote: { fontFamily: fonts.sansMedium, fontSize: 18, lineHeight: 26 },
  headline: { fontFamily: fonts.sansSemibold, fontSize: 17, lineHeight: 22 },
  title3: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 25 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 23 },
  callout: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21 },
  sub: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 19 },
  caption: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: fonts.sansSemibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.9, textTransform: 'uppercase' },
  button: { fontFamily: fonts.sansSemibold, fontSize: 16, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

/** Shared native stack header look: cream bar, bold large title. */
export const stackHeader = {
  headerShadowVisible: false,
  headerLargeTitleShadowVisible: false,
  headerStyle: { backgroundColor: colors.cream },
  headerLargeStyle: { backgroundColor: colors.cream },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontFamily: fonts.sansSemibold, fontSize: 17, color: colors.ink },
  headerLargeTitleStyle: { fontFamily: fonts.heading, fontSize: 34, color: colors.ink },
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: colors.cream },
};

/** Verse highlight swatches, keyed by the stored highlight name. */
export const highlightColors = {
  yellow: colors.hlYellow,
  green: colors.hlGreen,
  pink: colors.hlPink,
} as const;
