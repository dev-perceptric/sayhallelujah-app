import { refLabel } from '@/data/books';
import { prayerForDay } from '@/data/prayers';
import { verseForDay } from '@/data/verses';
import type { AppState } from '@/store/app';
import { dayOfYear, todayKey, weekOf, type DayKey } from './dates';
import { recapHeadline, recapTopicLine, weekRecap, type RecapSource } from './recap';
import type { ReminderKind } from './reminderPlan';

export type ReminderMessage = { title: string; body: string };

type Context = { verse: string; prayer: string; minutes: number };
type Writer = (context: Context) => ReminderMessage;

const PRAYER_MESSAGES: Writer[] = [
  ({ verse, minutes }) => ({ title: 'Time with God 🙏', body: `Today's verse is ${verse}. ${minutes} minutes is all it takes.` }),
  ({ verse, prayer }) => ({ title: 'Good morning ☀️', body: `${verse} and "${prayer}" are ready for you.` }),
  ({ prayer }) => ({ title: 'Say Hallelujah 🙌', body: `"${prayer}" is waiting. Read, pray and give thanks.` }),
  ({ verse }) => ({ title: 'Your verse is here 📖', body: `Start with ${verse}, then one thing you're thankful for.` }),
];

const EVENING_MESSAGES: Writer[] = [
  ({ minutes }) => ({ title: 'Still time today 🌙', body: `${minutes} minutes before bed keeps your streak going.` }),
  ({ verse }) => ({ title: 'End the day with God 💛', body: `Read ${verse} and give thanks for one thing from today.` }),
  () => ({ title: "Don't lose your streak 🔥", body: "You haven't prayed yet today. It only takes a few minutes." }),
];

const MESSAGES: Record<Exclude<ReminderKind, 'recap'>, Writer[]> = { prayer: PRAYER_MESSAGES, evening: EVENING_MESSAGES };

const RECAP_TITLE = 'Your week with God 🙌';

/** Sunday's recap note. It uses this week's numbers; a Sunday further out gets a general note. */
const recapMessage = (day: DayKey, s: RecapSource, today: DayKey): ReminderMessage => {
  if (!weekOf(today).includes(day)) return { title: RECAP_TITLE, body: 'See how your week went and get ready for the next one.' };
  const recap = weekRecap(s, day);
  const lines = [recapHeadline(recap, true), recapTopicLine(recap), 'Tap to see your recap.'].filter(Boolean);
  return { title: RECAP_TITLE, body: lines.join(' ') };
};

type MessageSource = Pick<AppState, 'topics' | 'minutes'> & RecapSource;

/** The words on a reminder. They change from day to day and point to that day's verse and prayer. */
export const reminderMessage = (kind: ReminderKind, day: DayKey, s: MessageSource, plus: boolean, today: DayKey = todayKey()): ReminderMessage => {
  if (kind === 'recap') return recapMessage(day, s, today);
  const writers = MESSAGES[kind];
  const write = writers[dayOfYear(day) % writers.length] ?? PRAYER_MESSAGES[0]!;
  return write({ verse: refLabel(verseForDay(day, s.topics)), prayer: prayerForDay(day, s.topics, plus).title, minutes: s.minutes });
};
