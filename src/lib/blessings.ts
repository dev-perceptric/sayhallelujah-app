/* eslint-disable ts-patterns/no-magic-numbers -- card sizes, paper colors and Bible references are fixed design data */
import type { PassageRef } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import type { HolyDay } from './holyDays';

export type Paper = { background: string; ink: string; soft: string; line: string };

/** Soft stationery colors. The card looks the same in light and dark mode. */
const PAPERS = {
  cream: { background: '#FBF5E9', ink: '#3A2F1E', soft: '#6E6149', line: '#D9BE86' },
  blush: { background: '#FBEDE6', ink: '#4A2A22', soft: '#7D574B', line: '#E0AE98' },
  sage: { background: '#EEF1E0', ink: '#2E3720', soft: '#5A653F', line: '#B4BF8E' },
  sky: { background: '#E9F0F3', ink: '#21343D', soft: '#4D646F', line: '#A4BFCA' },
  lilac: { background: '#F2ECF5', ink: '#3A2B45', soft: '#675673', line: '#C3AFD0' },
  night: { background: '#1F2738', ink: '#F6EBD3', soft: '#CFC6B4', line: '#8A7A55' },
} as const satisfies Record<string, Paper>;

export type Occasion = { id: string; label: string; paper: Paper; photo: PhotoKey; note: string; verses: readonly PassageRef[] };

const at = (book: number, chapter: number, from: number, to?: number): PassageRef => (to ? { book, chapter, from, to } : { book, chapter, from });

export const OCCASIONS: readonly Occasion[] = [
  { id: 'thinking', label: 'Thinking of you', paper: PAPERS.cream, photo: 'lilies', note: 'You were on my mind today. I hope you feel how loved you are.', verses: [at(50, 1, 3), at(4, 6, 24), at(20, 17, 17)] },
  { id: 'praying', label: 'Praying for you', paper: PAPERS.sky, photo: 'noahDove', note: 'I\'m praying for you today. You don\'t have to carry this alone.', verses: [at(60, 5, 7), at(40, 11, 28), at(4, 6, 24)] },
  { id: 'thanks', label: 'Thank you', paper: PAPERS.sage, photo: 'sunflowers', note: 'Thank you for everything you do. I see it, and so does God.', verses: [at(50, 1, 3), at(52, 5, 18), at(20, 17, 17)] },
  { id: 'birthday', label: 'Happy birthday', paper: PAPERS.blush, photo: 'rose', note: 'Happy birthday! I\'m so glad God made you.', verses: [at(19, 118, 24), at(4, 6, 24), at(19, 139, 14)] },
  { id: 'well', label: 'Get well soon', paper: PAPERS.sage, photo: 'meadow', note: 'Rest well and take it slow. I\'m praying for your healing.', verses: [at(24, 17, 14), at(19, 73, 26), at(23, 40, 31)] },
  { id: 'courage', label: 'Be brave', paper: PAPERS.cream, photo: 'eagle', note: 'I believe in you, and God is going with you.', verses: [at(50, 4, 13), at(6, 1, 9), at(55, 1, 7)] },
  { id: 'loss', label: 'With sympathy', paper: PAPERS.lilac, photo: 'lavender', note: 'I\'m so sorry for your loss. I\'m here, and I\'m holding you in prayer.', verses: [at(19, 34, 18), at(40, 5, 4), at(19, 147, 3)] },
  { id: 'night', label: 'Good night', paper: PAPERS.night, photo: 'nightLake', note: 'Sleep well tonight. God is watching over you.', verses: [at(19, 4, 8), at(40, 11, 28), at(4, 6, 24)] },
];

/** Evenings and solemn days get a quieter paper. */
const HOLY_PAPER: Record<string, Paper> = {
  epiphany: PAPERS.night, 'ash-wednesday': PAPERS.lilac, 'palm-sunday': PAPERS.sage, 'good-friday': PAPERS.lilac, pentecost: PAPERS.blush, ascension: PAPERS.sky, 'christmas-eve': PAPERS.night,
};

export const holyOccasion = ({ id, name, photo, note, passage }: HolyDay): Occasion => ({ id, label: name, paper: HOLY_PAPER[id] ?? PAPERS.cream, photo, note, verses: [passage, at(4, 6, 24)] });

/** Photos to choose from, after the one that comes with the card. */
export const BLESSING_PHOTOS: readonly PhotoKey[] = ['lilies', 'rose', 'sunflowers', 'lavender', 'cherry', 'meadow', 'jesusLamb', 'jesusWalk', 'noahDove', 'mountainDawn', 'crossHill', 'nightLake'];

export const BLESSING_PIXELS = { width: 1080, height: 1440 } as const;
export const BLESSING_SHAPE = BLESSING_PIXELS.height / BLESSING_PIXELS.width;

const CLOSED_QUOTE = /“[^“”]*”/;
/** Tidies a verse that stands on its own: drops a quote mark left open, and starts and ends it cleanly. */
export const standalone = (text: string): string => {
  const bare = CLOSED_QUOTE.test(text) ? text : text.replace(/[“”]/g, '').replace(/^‘/, '');
  const ended = bare.trim().replace(/[,;:]$/, '.');
  return ended.charAt(0).toUpperCase() + ended.slice(1);
};

const LONG_VERSE = 100;
const LONG_NOTE = 90;
const LINE = 1.35;
/** Every size on the card is a share of its width, so the saved picture matches the preview. */
export const blessingSizes = (width: number, verseLength: number, noteLength: number) => {
  const text = (share: number, line = LINE) => ({ fontSize: width * share, lineHeight: width * share * line });
  return {
    frame: width * 0.035,
    corner: width * 0.03,
    pad: width * 0.075,
    gap: width * 0.03,
    arch: width * 0.56,
    archMin: width * 0.3,
    rim: width * 0.014,
    to: text(0.085, 1.3),
    note: text(noteLength > LONG_NOTE ? 0.049 : 0.058, 1.36),
    verse: text(verseLength > LONG_VERSE ? 0.031 : 0.036, 1.5),
    reference: text(0.027),
    brand: text(0.02),
  };
};
