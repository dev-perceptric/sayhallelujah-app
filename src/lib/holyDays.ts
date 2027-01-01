/* eslint-disable ts-patterns/no-magic-numbers -- the numbers are church calendar dates and Bible references */
import type { PassageRef } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import { addDays, daysBetween, fromKey, monthKey, toKey, type DayKey } from './dates';
import { ashWednesday, easterSunday } from './easter';

export type HolyDay = {
  id: string;
  name: string;
  photo: PhotoKey;
  /** One line for lists. */
  line: string;
  /** What the day is about, for someone new to it. */
  about: string;
  passage: PassageRef;
  /** A ready-made note for a blessing card. */
  note: string;
  /** A reading plan that starts here. */
  plan?: { id: string; label: string };
  date: (year: number) => DayKey;
};

const fixed = (month: number, day: number) => (year: number): DayKey => toKey(new Date(year, month - 1, day, 12));
const fromEaster = (days: number) => (year: number): DayKey => addDays(easterSunday(year), days);
/** The fourth Sunday before Christmas. */
const firstAdvent = (year: number): DayKey => {
  const christmas = fixed(12, 25)(year);
  return addDays(christmas, -(fromKey(christmas).getDay() || 7) - 21);
};

export const HOLY_DAYS: readonly HolyDay[] = [
  {
    id: 'epiphany', name: 'Epiphany', photo: 'wiseMen', date: fixed(1, 6), passage: { book: 40, chapter: 2, from: 10 },
    line: 'The wise men find Jesus.',
    about: 'Wise men from the East followed a star for a long way, and it led them to Jesus. Today we remember that He came for everyone, near and far.',
    note: 'May you find Jesus close by today, wherever the road takes you.',
  },
  {
    id: 'ash-wednesday', name: 'Ash Wednesday', photo: 'jesusDesert', date: ashWednesday, passage: { book: 19, chapter: 51, from: 10 },
    line: 'The first day of Lent.',
    about: 'Lent is the season of about six weeks that leads to Easter. Many churches mark a cross of ashes on the forehead, as a reminder that life is short and God is kind. It\'s a good day to start fresh with Him.',
    note: 'Praying for you as Lent begins. May these weeks bring you closer to Jesus.',
    plan: { id: 'lent', label: 'Open 40 Days with Jesus' },
  },
  {
    id: 'palm-sunday', name: 'Palm Sunday', photo: 'oliveTree', date: fromEaster(-7), passage: { book: 43, chapter: 12, from: 13 },
    line: 'Jesus rides into Jerusalem.',
    about: 'Jesus came into Jerusalem on a young donkey, and crowds waved palm branches and shouted "Hosanna!" It means "Save us." Holy Week starts here.',
    note: 'Hosanna! Wishing you a joyful Palm Sunday and a peaceful Holy Week.',
  },
  {
    id: 'holy-thursday', name: 'Holy Thursday', photo: 'jesusSupper', date: fromEaster(-3), passage: { book: 43, chapter: 13, from: 34 },
    line: 'The Last Supper.',
    about: 'On the night before He died, Jesus washed His friends\' feet and shared a last meal with them. Then He asked them to love each other the way He loved them.',
    note: 'So thankful for you today. May you feel how deeply Jesus loves you.',
  },
  {
    id: 'good-friday', name: 'Good Friday', photo: 'threeCrosses', date: fromEaster(-2), passage: { book: 45, chapter: 5, from: 8 },
    line: 'Jesus gives His life for us.',
    about: 'Today we remember Jesus on the cross. It\'s a sad day, and we call it good because of the love behind it. Take a slow moment to say thank you.',
    note: 'Remembering today how much He loves you. Praying for you.',
  },
  {
    id: 'easter', name: 'Easter', photo: 'emptyTombTwo', date: easterSunday, passage: { book: 40, chapter: 28, from: 6 },
    line: 'He is risen!',
    about: 'Early on Sunday morning, the stone was rolled away and the tomb was empty. Jesus is alive! It\'s the happiest day of the Christian year.',
    note: 'He is risen! Wishing you a morning full of joy and hope.',
  },
  {
    id: 'ascension', name: 'Ascension Day', photo: 'jesusWalk', date: fromEaster(39), passage: { book: 44, chapter: 1, from: 9 },
    line: 'Jesus returns to His Father.',
    about: 'Forty days after Easter, Jesus went up to heaven. Before He left, He promised His friends that He would always be with them. Some churches keep this day on the Sunday after.',
    note: 'He promised to be with us always. May you feel Him near today.',
  },
  {
    id: 'pentecost', name: 'Pentecost', photo: 'dove', date: fromEaster(49), passage: { book: 44, chapter: 2, from: 4 },
    line: 'The Holy Spirit comes.',
    about: 'Jesus\' friends were praying together when the Holy Spirit filled them with courage. They went out and told everyone about Him. Many people call it the birthday of the Church.',
    note: 'May the Holy Spirit fill you with courage and peace today.',
  },
  {
    id: 'all-saints', name: 'All Saints\' Day', photo: 'churchCandles', date: fixed(11, 1), passage: { book: 40, chapter: 5, from: 8 },
    line: 'Thanking God for those who went before us.',
    about: 'Today many churches thank God for everyone who followed Jesus before us. Some are famous. Some are the grandmother who taught you to pray.',
    note: 'Thinking today of the people who showed us Jesus. You\'re one of them for me.',
  },
  {
    id: 'advent', name: 'First Sunday of Advent', photo: 'oilLamp', date: firstAdvent, passage: { book: 23, chapter: 9, from: 2 },
    line: 'We start getting ready for Christmas.',
    about: 'Advent means "coming." For about four weeks we wait for Christmas, and many families light one more candle each Sunday.',
    note: 'Wishing you light and hope as Advent begins.',
    plan: { id: 'advent', label: 'See the Advent plan' },
  },
  {
    id: 'christmas-eve', name: 'Christmas Eve', photo: 'shepherdsNight', date: fixed(12, 24), passage: { book: 42, chapter: 2, from: 14 },
    line: 'The night the angels sang.',
    about: 'Shepherds were watching their sheep when the sky filled with light. Tonight we wait with them for the best news there is.',
    note: 'Peace to you and your home on this holy night.',
  },
  {
    id: 'christmas', name: 'Christmas Day', photo: 'nativity', date: fixed(12, 25), passage: { book: 42, chapter: 2, from: 11 },
    line: 'Jesus is born.',
    about: 'God came to live with us as a baby, in a small town, with a feeding trough for a bed. Merry Christmas!',
    note: 'Merry Christmas! May the joy of Jesus fill your home today.',
  },
];

export type DatedHolyDay = HolyDay & { day: DayKey };

const YEARS = new Map<number, readonly DatedHolyDay[]>();

/** Every holy day in a year, in order. Dates follow the Western church calendar. */
const holyDaysIn = (year: number): readonly DatedHolyDay[] => {
  const known = YEARS.get(year);
  if (known) return known;
  const days = HOLY_DAYS.map((item) => ({ ...item, day: item.date(year) })).sort((a, b) => a.day.localeCompare(b.day));
  YEARS.set(year, days);
  return days;
};

const yearOf = (day: DayKey): number => fromKey(day).getFullYear();

export const holyDayOn = (day: DayKey): DatedHolyDay | undefined => holyDaysIn(yearOf(day)).find((item) => item.day === day);

export const holyDaysInMonth = (day: DayKey): readonly DatedHolyDay[] => holyDaysIn(yearOf(day)).filter((item) => monthKey(item.day) === monthKey(day));

/** The first holy day on or after a day. */
export const nextHolyDay = (day: DayKey): DatedHolyDay | undefined =>
  [...holyDaysIn(yearOf(day)), ...holyDaysIn(yearOf(day) + 1)].find((item) => item.day >= day);

/** The next year of holy days, soonest first. */
export const holyDaysAhead = (today: DayKey): readonly DatedHolyDay[] =>
  [...holyDaysIn(yearOf(today)), ...holyDaysIn(yearOf(today) + 1)].filter((item) => item.day >= today).slice(0, HOLY_DAYS.length);

const SOON_DAYS = 3;
/** A holy day that is today or in the next few days. */
export const holyDaySoon = (today: DayKey): DatedHolyDay | undefined => {
  const next = nextHolyDay(today);
  return next && daysBetween(today, next.day) <= SOON_DAYS ? next : undefined;
};

const COUNTDOWN_DAYS = 60;
/** "Today", "Tomorrow" or "In 12 days". Further away or in the past, the date. */
export const whenLabel = (day: DayKey, today: DayKey): string => {
  const away = daysBetween(today, day);
  if (away === 0) return 'Today';
  if (away === 1) return 'Tomorrow';
  if (away > 1 && away <= COUNTDOWN_DAYS) return `In ${away} days`;
  return fromKey(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};
