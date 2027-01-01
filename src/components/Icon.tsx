import { SymbolView, type AndroidSymbol } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

import { colors, size } from '@/theme';

/** SF Symbols on iOS, Material Symbols on Android and web. */
const ICONS = {
  sun: { ios: 'sun.max', other: 'light_mode' },
  hands: { ios: 'hands.and.sparkles', other: 'volunteer_activism' },
  library: { ios: 'books.vertical', other: 'auto_stories' },
  book: { ios: 'book', other: 'menu_book' },
  person: { ios: 'person.crop.circle', other: 'account_circle' },
  check: { ios: 'checkmark', other: 'check' },
  grid: { ios: 'square.grid.2x2', other: 'grid_view' },
  quiz: { ios: 'questionmark.bubble', other: 'quiz' },
  wind: { ios: 'wind', other: 'air' },
  close: { ios: 'xmark', other: 'close' },
  plus: { ios: 'plus', other: 'add' },
  play: { ios: 'play.fill', other: 'play_arrow' },
  pause: { ios: 'pause.fill', other: 'pause' },
  back15: { ios: 'gobackward.15', other: 'replay_10' },
  forward15: { ios: 'goforward.15', other: 'forward_10' },
  download: { ios: 'arrow.down.circle', other: 'download' },
  share: { ios: 'square.and.arrow.up', other: 'share' },
  chevronRight: { ios: 'chevron.right', other: 'chevron_right' },
  chevronLeft: { ios: 'chevron.left', other: 'chevron_left' },
  chevronDown: { ios: 'chevron.down', other: 'expand_more' },
  more: { ios: 'ellipsis', other: 'more_horiz' },
  heart: { ios: 'heart', other: 'favorite' },
  moon: { ios: 'moon.stars', other: 'bedtime' },
  search: { ios: 'magnifyingglass', other: 'search' },
  bell: { ios: 'bell', other: 'notifications' },
  pencil: { ios: 'pencil', other: 'edit' },
  bookmark: { ios: 'bookmark', other: 'bookmark' },
  gear: { ios: 'gearshape', other: 'settings' },
  trash: { ios: 'trash', other: 'delete' },
  lock: { ios: 'lock.fill', other: 'lock' },
  sparkle: { ios: 'sparkle', other: 'auto_awesome' },
  mail: { ios: 'envelope', other: 'mail' },
  refresh: { ios: 'arrow.clockwise', other: 'refresh' },
  textformat: { ios: 'textformat.size', other: 'format_size' },
  film: { ios: 'film', other: 'movie' },
  music: { ios: 'music.note', other: 'music_note' },
  chat: { ios: 'bubble.left.and.text.bubble.right', other: 'forum' },
  send: { ios: 'arrow.up', other: 'arrow_upward' },
  people: { ios: 'person.2', other: 'group' },
} as const satisfies Record<string, { ios: SFSymbol; other: AndroidSymbol }>;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; size?: number; color?: ColorValue; weight?: 'regular' | 'medium' | 'semibold' };

export function Icon({ name, size: iconSize = size.icon, color = colors.ink, weight = 'regular' }: Props) {
  const icon = ICONS[name];
  return (
    <SymbolView
      name={{ ios: icon.ios, android: icon.other, web: icon.other }}
      size={iconSize}
      tintColor={color}
      weight={weight}
      style={{ width: iconSize, height: iconSize }}
    />
  );
}
