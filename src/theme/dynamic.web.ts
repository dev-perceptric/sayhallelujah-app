import type { ColorValue } from 'react-native';

import { palette, type Scheme, type Tone } from './palette';

const variable = (tone: Tone): string => `--sh-${tone}`;

const declarations = (scheme: Scheme): string =>
  Object.entries(palette[scheme])
    .map(([tone, value]) => `--sh-${tone}:${value};`)
    .join('');

/** The web preview uses CSS variables. data-theme on the page forces light or dark; without it the browser setting wins. */
const css = [
  `:root{${declarations('light')}}`,
  `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${declarations('dark')}}}`,
  `:root[data-theme="dark"]{${declarations('dark')}}`,
].join('\n');

const install = (): void => {
  if (typeof document === 'undefined' || document.getElementById('sh-colors')) return;
  const style = document.createElement('style');
  style.id = 'sh-colors';
  style.textContent = css;
  document.head.appendChild(style);
};

install();

export const toneColor = (tone: Tone): ColorValue => `var(${variable(tone)}, ${palette.light[tone]})`;
