/** The 66 books in canon order. Book numbers in the Bible database start at 1 for Genesis. */
export const BOOK_NAMES = [
  'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel',
  '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalms', 'Proverbs',
  'Ecclesiastes', 'Song of Solomon', 'Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos',
  'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi', 'Matthew',
  'Mark', 'Luke', 'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians',
  'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter',
  '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation',
] as const;

const PSALMS_BOOK = 19;
const OLD_TESTAMENT_BOOKS = 39;

export const bookName = (book: number): string => BOOK_NAMES[book - 1] ?? 'Unknown';

/** "Psalm 23" reads better than "Psalms 23" for a single chapter. */
export const chapterLabel = (book: number, chapter: number): string =>
  `${book === PSALMS_BOOK ? 'Psalm' : bookName(book)} ${chapter}`;

export type PassageRef = { book: number; chapter: number; from: number; to?: number };

export const refLabel = (ref: PassageRef): string =>
  `${chapterLabel(ref.book, ref.chapter)}:${ref.from}${ref.to && ref.to !== ref.from ? `–${ref.to}` : ''}`;

export const verseKey = (book: number, chapter: number, verse: number): string => `${book}:${chapter}:${verse}`;

export const parseVerseKey = (key: string): PassageRef => {
  const [book, chapter, verse] = key.split(':').map(Number);
  return { book: book ?? 1, chapter: chapter ?? 1, from: verse ?? 1 };
};

export const testaments = [
  { title: 'Old Testament', books: BOOK_NAMES.slice(0, OLD_TESTAMENT_BOOKS).map((name, index) => ({ name, book: index + 1 })) },
  { title: 'New Testament', books: BOOK_NAMES.slice(OLD_TESTAMENT_BOOKS).map((name, index) => ({ name, book: index + OLD_TESTAMENT_BOOKS + 1 })) },
];
