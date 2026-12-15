import type { AppState } from '@/store/app';
import { clock, clockOn, type Clock } from './clock';
import { addDays, fromKey, toKey, type DayKey } from './dates';

export type ReminderKind = 'prayer' | 'evening' | 'recap';

export type PlannedReminder = { id: string; kind: ReminderKind; day: DayKey; date: Date };

export type ReminderPermission = 'granted' | 'denied' | 'undetermined' | 'unsupported';

/** iOS keeps at most 64 pending notifications per app. Two weeks of two reminders a day stays well under that. */
export const DAYS_AHEAD = 14;
export const REMINDER_ID_PREFIX = 'sayhallelujah-reminder-';
export const DAYS_PER_WEEK = 7;
const MS_PER_MINUTE = 60_000;
const SUNDAY = 0;
const RECAP_HOUR = 19;
/** The weekly recap goes out Sunday at 7:00 PM. */
export const RECAP_TIME = clock(RECAP_HOUR, 0);

type ReminderSettings = Pick<AppState, 'onboarded' | 'reminders' | 'prayerDays' | 'prayerTimes' | 'eveningTime' | 'prayedDays' | 'weeklyRecap'>;

const at = (kind: ReminderKind, day: DayKey, time: Clock): PlannedReminder => ({
  id: `${REMINDER_ID_PREFIX}${kind}-${day}`,
  kind,
  day,
  date: clockOn(time, fromKey(day)),
});

const recapFor = (s: ReminderSettings, day: DayKey): PlannedReminder[] =>
  s.weeklyRecap && fromKey(day).getDay() === SUNDAY ? [at('recap', day, RECAP_TIME)] : [];

const forDay = (s: ReminderSettings, day: DayKey, today: DayKey): PlannedReminder[] => {
  if (day === today && s.prayedDays.includes(today)) return recapFor(s, day);
  const weekday = fromKey(day).getDay();
  const prayerTime = s.prayerTimes[weekday];
  const prayerOn = s.reminders.morning && Boolean(s.prayerDays[weekday]) && prayerTime !== undefined;
  const prayer = prayerOn && prayerTime !== undefined ? [at('prayer', day, prayerTime)] : [];
  const eveningAfterPrayer = !prayerOn || prayerTime === undefined || s.eveningTime > prayerTime;
  const evening = s.reminders.evening && eveningAfterPrayer ? [at('evening', day, s.eveningTime)] : [];
  return [...prayer, ...evening, ...recapFor(s, day)];
};

/**
 * Every reminder to schedule for the next two weeks, soonest first.
 * Today's reminders drop out once the person has prayed, so nobody gets nagged after they are done.
 */
export const planReminders = (s: ReminderSettings, now: Date = new Date()): PlannedReminder[] => {
  if (!s.onboarded) return [];
  const today = toKey(now);
  const soonest = now.getTime() + MS_PER_MINUTE;
  return Array.from({ length: DAYS_AHEAD }, (_, offset) => addDays(today, offset))
    .flatMap((day) => forDay(s, day, today))
    .filter((reminder) => reminder.date.getTime() > soonest)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
};

/** Changes whenever the reminders on the phone need to be rebuilt. */
export const reminderSignature = (s: AppState): string =>
  JSON.stringify([
    s.onboarded,
    s.reminders.morning,
    s.reminders.evening,
    s.weeklyRecap,
    s.prayerDays,
    s.prayerTimes,
    s.eveningTime,
    s.prayedDays.includes(toKey(new Date())),
    s.topics,
    s.minutes,
  ]);
