import { Appearance as SystemAppearance } from 'react-native';

import type { Appearance } from '@/store/app';

const OVERRIDE = { system: 'unspecified', light: 'light', dark: 'dark' } as const;

/** Forces light or dark for the whole app, or follows the phone. Native colors switch on their own. */
export const applyAppearance = (choice: Appearance): void => SystemAppearance.setColorScheme(OVERRIDE[choice]);
