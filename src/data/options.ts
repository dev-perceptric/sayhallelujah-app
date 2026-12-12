/* eslint-disable ts-patterns/no-magic-numbers -- the daily goal choices are the minute values themselves */
import type { Background, DailyMinutes, Voice } from '@/store/app';

export const MINUTE_CHOICES: { minutes: DailyMinutes; detail: string }[] = [
  { minutes: 3, detail: 'A quick verse and prayer' },
  { minutes: 5, detail: 'Verse, prayer and thanks' },
  { minutes: 10, detail: 'A longer, deeper time' },
];

export const REMINDER_TIMES = [
  { time: '6:00 AM', detail: 'Before the day starts' },
  { time: '7:00 AM', detail: 'Morning prayer' },
  { time: '8:00 AM', detail: 'With your coffee' },
  { time: '9:00 PM', detail: 'Evening reflection' },
];

export const VOICES: Voice[] = ['Grace', 'Daniel', 'Ruth'];
export const BACKGROUNDS: Background[] = ['Piano', 'Rain', 'Choir', 'None'];
