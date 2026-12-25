/* eslint-disable ts-patterns/no-magic-numbers -- scripture references are data: book, chapter and verse numbers */
import type { PhotoKey } from './photos';

type Spot = readonly [chapter: number, verse: number];

/** Bible stories the app has a painting of, and the verses that tell them. */
export const SCENES: readonly { photo: PhotoKey; book: number; start: Spot; end: Spot }[] = [
  { photo: 'wilderness', book: 40, start: [4, 1], end: [4, 11] },
  { photo: 'wilderness', book: 41, start: [1, 12], end: [1, 13] },
  { photo: 'wilderness', book: 42, start: [4, 1], end: [4, 13] },
  { photo: 'sermon', book: 40, start: [5, 1], end: [7, 29] },
  { photo: 'sermon', book: 42, start: [6, 17], end: [6, 49] },
  { photo: 'storm', book: 40, start: [8, 23], end: [8, 27] },
  { photo: 'storm', book: 41, start: [4, 35], end: [4, 41] },
  { photo: 'storm', book: 42, start: [8, 22], end: [8, 25] },
  { photo: 'healing', book: 40, start: [20, 29], end: [20, 34] },
  { photo: 'healing', book: 41, start: [10, 46], end: [10, 52] },
  { photo: 'healing', book: 42, start: [18, 35], end: [18, 43] },
  { photo: 'healing', book: 43, start: [9, 1], end: [9, 41] },
  { photo: 'samaria', book: 43, start: [4, 1], end: [4, 42] },
  { photo: 'gethsemane', book: 40, start: [26, 36], end: [26, 46] },
  { photo: 'gethsemane', book: 41, start: [14, 32], end: [14, 42] },
  { photo: 'gethsemane', book: 42, start: [22, 39], end: [22, 46] },
  { photo: 'goodShepherd', book: 19, start: [23, 1], end: [23, 6] },
  { photo: 'goodShepherd', book: 23, start: [40, 11], end: [40, 11] },
  { photo: 'goodShepherd', book: 40, start: [18, 12], end: [18, 14] },
  { photo: 'goodShepherd', book: 42, start: [15, 3], end: [15, 7] },
  { photo: 'goodShepherd', book: 43, start: [10, 1], end: [10, 30] },
  { photo: 'walkingOnWater', book: 40, start: [14, 22], end: [14, 33] },
  { photo: 'walkingOnWater', book: 41, start: [6, 45], end: [6, 52] },
  { photo: 'walkingOnWater', book: 43, start: [6, 16], end: [6, 21] },
  { photo: 'emmaus', book: 42, start: [24, 13], end: [24, 35] },
];

/** For the rest of Matthew, Mark, Luke and John. */
export const JESUS_PHOTOS: readonly PhotoKey[] = ['headOfChrist', 'sermon', 'wilderness'];

/** For every other book. None show people, so the picture never seems to say who the verse is about. */
export const VERSE_PHOTOS: readonly PhotoKey[] = ['meadow', 'bibleWindow', 'dusk', 'path', 'biblePicnic', 'lake', 'waves', 'bible', 'pines', 'ocean', 'bibleDesk', 'rose'];
