import { useColorScheme } from 'react-native';

import { useApp } from '@/store/app';
import { palette, type Scheme } from '@/theme';

/** Light or dark, from the app setting or else the phone. */
export const useScheme = (): Scheme => {
  const choice = useApp((s) => s.appearance);
  const system = useColorScheme();
  if (choice !== 'system') return choice;
  return system === 'dark' ? 'dark' : 'light';
};

/** Plain color strings for the current mode, for animations that blend between colors. */
export const usePalette = () => palette[useScheme()];
