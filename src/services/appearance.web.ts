import type { Appearance } from '@/store/app';

/** The web preview reads data-theme to pick the light or dark CSS colors. */
export const applyAppearance = (choice: Appearance): void => {
  if (typeof document === 'undefined') return;
  if (choice === 'system') {
    delete document.documentElement.dataset.theme;
    return;
  }
  document.documentElement.dataset.theme = choice;
};
