import { clock, clockOn } from './clock';
import { addDays, fromKey, toKey, type DayKey } from './dates';

/** Free days before the plan starts. Must match the trial set up in App Store Connect. */
export const TRIAL_DAYS = 7;
/** How many days before the trial ends we send a heads-up. */
export const TRIAL_WARNING_DAYS = 2;
const WARNING_HOUR = 10;

/** The moment the trial ends for the local trial used before the App Store is set up. */
export const localTrialEnd = (startedOn: DayKey): Date => fromKey(addDays(startedOn, TRIAL_DAYS));

/** 10:00 AM two days before the trial ends, or null when that time has passed. */
export const trialWarningAt = (trialEnds: Date, now: Date = new Date()): Date | null => {
  const day = addDays(toKey(trialEnds), -TRIAL_WARNING_DAYS);
  const at = clockOn(clock(WARNING_HOUR), fromKey(day));
  return at.getTime() > now.getTime() ? at : null;
};

/** "Sunday, Dec 20". */
export const trialEndLabel = (trialEnds: Date): string => trialEnds.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
