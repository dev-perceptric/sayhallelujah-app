import { useColorScheme } from 'react-native';

import { useApp } from '@/store/app';
import type { Scheme } from '@/theme';

/** Light or dark, from the app setting or else the phone. */
export const useScheme = (): Scheme => {
  const choice = useApp((s) => s.appearance);
  const system = useColorScheme();
  if (choice !== 'system') return choice;
  return system === 'dark' ? 'dark' : 'light';
};
