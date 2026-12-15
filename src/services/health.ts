import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

import { getState } from '@/store/app';

type HealthKit = typeof import('@kingstinct/react-native-healthkit');

const MINDFUL = 'HKCategoryTypeIdentifierMindfulSession';
/** HealthKit's "not applicable" category value. Mindful sessions carry no other value. */
const NOT_APPLICABLE = 0;
/** HealthKit's "sharing authorized" status. */
const SHARING_AUTHORIZED = 2;
const MS_PER_MINUTE = 60_000;

let kit: Promise<HealthKit | null> | null = null;

/**
 * Loads HealthKit only when it can work: an iPhone running a development or App Store build.
 * Expo Go and the web preview do not include it.
 */
const loadKit = (): Promise<HealthKit | null> => {
  kit ??= (async () => {
    if (Platform.OS !== 'ios' || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return null;
    try {
      const healthKit = await import('@kingstinct/react-native-healthkit');
      return healthKit.isHealthDataAvailable() ? healthKit : null;
    } catch (error) {
      console.warn('Apple Health is not available in this build', error);
      return null;
    }
  })();
  return kit;
};

/** Asks to save Mindful Minutes. True when the person allowed it. */
export const connectHealth = async (): Promise<boolean> => {
  const healthKit = await loadKit();
  if (!healthKit) return false;
  try {
    await healthKit.requestAuthorization({ toShare: [MINDFUL] });
    return healthKit.authorizationStatusFor(MINDFUL) === SHARING_AUTHORIZED;
  } catch (error) {
    console.warn('Could not connect to Apple Health', error);
    return false;
  }
};

/** Saves a finished session as Mindful Minutes, ending now. Does nothing while the Health switch is off. */
export const logMindfulMinutes = async (minutes: number, endedAt: Date = new Date()): Promise<void> => {
  if (!getState().reminders.health || minutes <= 0) return;
  const healthKit = await loadKit();
  if (!healthKit) return;
  const startedAt = new Date(endedAt.getTime() - minutes * MS_PER_MINUTE);
  try {
    await healthKit.saveCategorySample(MINDFUL, NOT_APPLICABLE, startedAt, endedAt);
  } catch (error) {
    console.warn('Could not save Mindful Minutes', error);
  }
};
