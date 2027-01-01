import type { PassageRef } from '@/data/books';
import { DEVOTIONALS, type Devotional } from '@/data/devotionals';
import type { PhotoKey } from '@/data/photos';
import { dayOfYear, type DayKey } from './dates';

const YEAR_LENGTH = '2027-'.length;

/** The month and day of a date, such as "02-29". The same readings come around every year. */
export const monthDay = (key: DayKey): string => key.slice(YEAR_LENGTH);

const BY_DAY = new Map(DEVOTIONALS.map((item) => [item.d, item]));

export const devotionalFor = (day: string): Devotional | undefined => BY_DAY.get(day);

export const devotionalPassage = ({ ref: [book, chapter, from, to] }: Devotional): PassageRef => (to > from ? { book, chapter, from, to } : { book, chapter, from });

const PHOTOS: readonly PhotoKey[] = [
  'mountainDawn', 'path', 'galilee', 'lilies', 'jesusShore', 'vineyard', 'riceTerraces', 'sparrow', 'churchLight', 'jesusWalk', 'meadow', 'oliveTree', 'waterfall', 'deerStream', 'jesusPray', 'lavender',
  'galileeTwo', 'cherry', 'jesusSheep', 'mountainDawnTwo', 'bible', 'chapelSea', 'desertDusk', 'jesusHill', 'sunflowers', 'dove', 'jesusWaterTwo', 'churchCountry', 'coffee', 'ruthWheat', 'rainbow',
];

export const devotionalPhoto = (day: DayKey): PhotoKey => PHOTOS[dayOfYear(day) % PHOTOS.length] ?? 'path';
