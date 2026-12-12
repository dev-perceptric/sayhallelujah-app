import { Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

import { actions } from '@/store/app';

/**
 * Subscriptions run on this phone only until RevenueCat and App Store Connect products are set up.
 * Swap these functions for RevenueCat calls; the screens only use this file.
 */
export type PlanId = 'yearly' | 'monthly';

export const PLAN_PRICES: Record<PlanId, { title: string; price: string; detail: string }> = {
  yearly: { title: 'Yearly', price: '$49.99', detail: 'Just $4.17 a month' },
  monthly: { title: 'Monthly', price: '$9.99', detail: 'Billed every month' },
};

export const TRIAL_DAYS = 7;

export const startTrial = async (_plan: PlanId): Promise<boolean> => {
  actions.startTrial();
  return true;
};

export const restorePurchases = async (): Promise<void> => {
  Alert.alert('Restore purchases', 'No past purchases were found for this Apple ID.');
};

export const LINKS = {
  terms: 'https://sayhallelujah.app/terms',
  privacy: 'https://sayhallelujah.app/privacy',
  support: 'https://sayhallelujah.app/support',
} as const;

export const openLink = (url: string): void => {
  WebBrowser.openBrowserAsync(url);
};
