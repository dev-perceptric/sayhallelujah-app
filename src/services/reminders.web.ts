import type { ReminderPermission } from '@/lib/reminderPlan';

/** The web preview has no notifications. These stand-ins keep the same shape as the phone version. */

export const reminderPermission = async (): Promise<ReminderPermission> => 'unsupported';

export const askForReminders = async (): Promise<ReminderPermission> => 'unsupported';

export const openNotificationSettings = (): void => undefined;

export const syncReminders = async (): Promise<void> => undefined;

export const syncTrialWarning = async (_trialEnds: Date | null): Promise<void> => undefined;

export const useReminders = (): void => undefined;

export const useReminderPermission = (): [ReminderPermission, () => Promise<ReminderPermission>] => ['unsupported', askForReminders];
