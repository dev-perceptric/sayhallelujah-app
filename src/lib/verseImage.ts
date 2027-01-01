/* eslint-disable ts-patterns/no-magic-numbers -- image sizes and text scales for the shared picture are fixed design data */
import type { PhotoKey } from '@/data/photos';
import { colors, palette } from '@/theme';

/** The shared picture always uses light colors, whatever mode the phone is in. */
const light = palette.light;

export type ImageFormat = 'story' | 'square';

export const IMAGE_FORMATS: readonly { value: ImageFormat; label: string }[] = [
  { value: 'story', label: 'Story' },
  { value: 'square', label: 'Post' },
];

/** Pixel size of the saved picture. Story fits Instagram and WhatsApp status. */
export const IMAGE_PIXELS: Record<ImageFormat, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
};

/** Width divided by height. */
export const aspectOf = (format: ImageFormat): number => IMAGE_PIXELS[format].width / IMAGE_PIXELS[format].height;

/** Fits the card inside the space on screen while keeping its shape. */
export const fitCard = (format: ImageFormat, room: { width: number; height: number }): { width: number; height: number } => {
  const aspect = aspectOf(format);
  const width = Math.min(room.width, room.height * aspect);
  return { width, height: width / aspect };
};

/** Verse text size as a share of card width. Longer verses get smaller text. */
const TEXT_SCALE: Record<ImageFormat, readonly { upTo: number; scale: number }[]> = {
  story: [
    { upTo: 90, scale: 0.09 },
    { upTo: 160, scale: 0.075 },
    { upTo: 260, scale: 0.064 },
    { upTo: 400, scale: 0.054 },
    { upTo: Infinity, scale: 0.045 },
  ],
  square: [
    { upTo: 90, scale: 0.075 },
    { upTo: 160, scale: 0.062 },
    { upTo: 260, scale: 0.05 },
    { upTo: 400, scale: 0.042 },
    { upTo: Infinity, scale: 0.035 },
  ],
};

const LINE_HEIGHT = 1.4;

export const verseTextSize = (format: ImageFormat, text: string, cardWidth: number): { fontSize: number; lineHeight: number } => {
  const step = TEXT_SCALE[format].find((entry) => text.length <= entry.upTo);
  const fontSize = Math.round(cardWidth * (step?.scale ?? 0.045));
  return { fontSize, lineHeight: Math.round(fontSize * LINE_HEIGHT) };
};

/** Padding and the small text (reference and brand), all as shares of card width. */
export const cardLayout = (cardWidth: number) => {
  const small = Math.round(cardWidth * 0.036);
  const pad = Math.round(cardWidth * 0.1);
  return { pad, small, smallLine: Math.round(small * LINE_HEIGHT), brand: Math.round(small * 0.85), brandBottom: Math.round(pad * 0.6) };
};

type Plain = 'cream' | 'sage' | 'ink';
export type Backdrop = PhotoKey | Plain;

/** Plain color cards and the text color that reads on each. */
export const PLAIN_BACKDROPS: Record<Plain, { background: string; text: string; soft: string }> = {
  cream: { background: light.cream, text: light.ink, soft: light.muted },
  sage: { background: colors.sage, text: colors.white, soft: colors.white },
  ink: { background: colors.night, text: light.cream, soft: light.cream },
};

export const BACKDROPS: readonly Backdrop[] = [
  'ocean', 'jesusWalk', 'crossHill', 'meadow', 'jesusWater', 'galilee', 'dusk', 'threeCrosses', 'noahDove', 'lake', 'sunflowers', 'lilies',
  'rose', 'mountainDawn', 'lavender', 'bethlehem', 'desertStars', 'night', 'cream', 'sage', 'ink'];

export const isPlain = (backdrop: Backdrop): backdrop is Plain => backdrop in PLAIN_BACKDROPS;
