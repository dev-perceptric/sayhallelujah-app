/* eslint-disable ts-patterns/no-magic-numbers -- the daily goal and reminder choices are the values themselves */
import { clock, type Clock } from '@/lib/clock';
import type { Appearance, Background, DailyMinutes, Voice } from '@/store/app';

export const MINUTE_CHOICES: { minutes: DailyMinutes; detail: string }[] = [
  { minutes: 3, detail: 'A quick verse and prayer' },
  { minutes: 5, detail: 'Verse, prayer and thanks' },
  { minutes: 10, detail: 'A longer, deeper time' },
];

export const REMINDER_TIMES: { time: Clock; detail: string }[] = [
  { time: clock(6), detail: 'Before the day starts 🌅' },
  { time: clock(7), detail: 'Morning prayer ☀️' },
  { time: clock(8), detail: 'With your coffee ☕' },
  { time: clock(21), detail: 'Evening reflection 🌙' },
];

export const VOICES: Voice[] = ['Grace', 'Daniel', 'Ruth'];
export const BACKGROUNDS: Background[] = ['Piano', 'Rain', 'Choir', 'None'];

/** Appearance choices in Settings, in the order they are shown. */
export const APPEARANCE_LABELS: Record<Appearance, string> = { system: 'Match phone', light: 'Light', dark: 'Dark' };
export const APPEARANCES: readonly Appearance[] = ['system', 'light', 'dark'];
