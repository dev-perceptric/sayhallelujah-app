import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState as PhoneState, Linking } from 'react-native';

import { reminderMessage } from '@/lib/reminderCopy';
import { planReminders, REMINDER_ID_PREFIX, reminderSignature, type ReminderPermission } from '@/lib/reminderPlan';
import { trialEndLabel, trialWarningAt, TRIAL_WARNING_DAYS } from '@/lib/trial';
import { getState, useApp } from '@/store/app';
import { planStatus } from './planStatus';

const REMINDER_DATA = { kind: 'reminder' } as const;

const PERMISSIONS: Record<Notifications.PermissionStatus, ReminderPermission> = {
  [Notifications.PermissionStatus.GRANTED]: 'granted',
  [Notifications.PermissionStatus.DENIED]: 'denied',
  [Notifications.PermissionStatus.UNDETERMINED]: 'undetermined',
};

export const reminderPermission = async (): Promise<ReminderPermission> => {
  const { status } = await Notifications.getPermissionsAsync();
  return PERMISSIONS[status];
};

/** Shows the system prompt the first time. After that it reports the answer the person gave. */
export const askForReminders = async (): Promise<ReminderPermission> => {
  const current = await reminderPermission();
  if (current !== 'undetermined') return current;
  const { status } = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  return PERMISSIONS[status];
};

export const openNotificationSettings = (): void => {
  Linking.openSettings();
};

const cancelOurReminders = async (): Promise<void> => {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const ours = pending.filter((request) => request.identifier.startsWith(REMINDER_ID_PREFIX));
  await Promise.all(ours.map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier)));
};

const applyReminders = async (): Promise<void> => {
  await cancelOurReminders();
  if ((await reminderPermission()) !== 'granted') return;
  const state = getState();
  const plus = planStatus(state).active;
  await Promise.all(
    planReminders(state).map((reminder) =>
      Notifications.scheduleNotificationAsync({
        identifier: reminder.id,
        content: { ...reminderMessage(reminder.kind, reminder.day, state, plus), sound: true, data: reminder.kind === 'recap' ? { kind: 'recap', week: reminder.day } : REMINDER_DATA },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.date },
      }),
    ),
  );
};

let queue: Promise<void> = Promise.resolve();

/** Rebuilds the next two weeks of reminders. Calls run one at a time so two rebuilds never mix. */
export const syncReminders = (): Promise<void> => {
  const previous = queue;
  queue = (async () => {
    await previous;
    try {
      await applyReminders();
    } catch (error) {
      console.warn('Could not schedule reminders', error);
    }
  })();
  return queue;
};

/* ---------- Trial heads-up ---------- */

const TRIAL_WARNING_ID = 'sayhallelujah-trial-warning';
const TRIAL_DATA = { kind: 'trial' } as const;

/** Schedules one note two days before the free trial ends, or clears it when there is no trial to warn about. */
export const syncTrialWarning = async (trialEnds: Date | null): Promise<void> => {
  try {
    await Notifications.cancelScheduledNotificationAsync(TRIAL_WARNING_ID);
    const at = trialEnds ? trialWarningAt(trialEnds) : null;
    if (!trialEnds || !at || (await reminderPermission()) !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      identifier: TRIAL_WARNING_ID,
      content: {
        title: `Your free trial ends in ${TRIAL_WARNING_DAYS} days`,
        body: `SayHallelujah Plus starts on ${trialEndLabel(trialEnds)}. To cancel, tap here and choose Manage or cancel. You won't be charged if you cancel before then.`,
        sound: true,
        data: TRIAL_DATA,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  } catch (error) {
    console.warn('Could not schedule the trial note', error);
  }
};

/**
 * Keeps reminders in step with the app. Runs once at the root of the app.
 * Rebuilds when settings change, when today's prayer is done, and when the app comes back to the front.
 * A tap on a reminder opens the Today tab.
 */
export const useReminders = (): void => {
  const signature = useApp(reminderSignature);
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    syncReminders();
  }, [signature]);

  useEffect(() => {
    const subscription = PhoneState.addEventListener('change', (next) => {
      if (next === 'active') syncReminders();
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const tapped = response?.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER;
    const data = tapped ? response.notification.request.content.data : undefined;
    if (data?.kind === 'recap') {
      Notifications.clearLastNotificationResponse();
      router.navigate({ pathname: '/recap', params: { week: typeof data.week === 'string' ? data.week : '' } });
      return;
    }
    if (data?.kind === TRIAL_DATA.kind) {
      Notifications.clearLastNotificationResponse();
      router.navigate('/me/settings');
      return;
    }
    if (data?.kind !== REMINDER_DATA.kind) return;
    Notifications.clearLastNotificationResponse();
    router.navigate('/today');
  }, [response]);
};

/** The current notification permission. It refreshes when the person comes back from the Settings app. */
export const useReminderPermission = (): [ReminderPermission, () => Promise<ReminderPermission>] => {
  const [permission, setPermission] = useState<ReminderPermission>('undetermined');

  const refresh = useCallback(async () => {
    const next = await reminderPermission();
    setPermission(next);
    return next;
  }, []);

  const ask = useCallback(async () => {
    const next = await askForReminders();
    setPermission(next);
    return next;
  }, []);

  useEffect(() => {
    // Read the permission once the screen is up, then again each time the app returns from Settings.
    const first = setTimeout(refresh, 0);
    const subscription = PhoneState.addEventListener('change', (next) => {
      if (next === 'active') refresh();
    });
    return () => {
      clearTimeout(first);
      subscription.remove();
    };
  }, [refresh]);

  return [permission, ask];
};
