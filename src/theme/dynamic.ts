import { Appearance, DynamicColorIOS, Platform, type ColorValue } from 'react-native';

import { palette, type Tone } from './palette';

/**
 * iOS swaps these colors by itself when the phone or the app switches to dark mode.
 * Android picks light or dark when the app opens.
 */
export const toneColor = (tone: Tone): ColorValue => {
  const { light, dark } = { light: palette.light[tone], dark: palette.dark[tone] };
  if (Platform.OS === 'ios') return DynamicColorIOS({ light, dark });
  return Appearance.getColorScheme() === 'dark' ? dark : light;
};
