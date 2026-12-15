import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Alert, Linking, AppState as PhoneState } from 'react-native';

import { localTrialEnd, TRIAL_DAYS, TRIAL_WARNING_DAYS } from '@/lib/trial';
import { actions, getState, subscribe, useApp, type AppState } from '@/store/app';
import { billingReady, buyPlan, linkBillingAccount, loadStorePrices, manageInStore, restorePlan, startBilling, type BillingPlan } from './billing';
import { syncTrialWarning } from './reminders';
import { supabase } from './supabase';

export { TRIAL_DAYS, TRIAL_WARNING_DAYS };

export type PlanId = BillingPlan;
export type PlanInfo = { title: string; price: string; detail: string; per: 'year' | 'month' };

/** Shown until the App Store sends real prices in the person's currency. */
const FALLBACK_PLANS: Record<PlanId, PlanInfo> = {
  yearly: { title: 'Yearly', price: '$49.99', detail: 'Just $4.17 a month', per: 'year' },
  monthly: { title: 'Monthly', price: '$9.99', detail: 'Billed every month', per: 'month' },
};
const FALLBACK_SAVINGS = 58;
const MONTHS_PER_YEAR = 12;
const PERCENT = 100;

const APPLE_SUBSCRIPTIONS = 'https://apps.apple.com/account/subscriptions';

/* ---------- Plan status ---------- */

export type PlanStatus = { active: boolean; trialEnds: Date | null; renews: boolean };

/** What the person has now. Uses the App Store once RevenueCat is set up, and the local trial before that. */
export const planStatus = (s: Pick<AppState, 'plus' | 'trialStartedOn'>, now: Date = new Date()): PlanStatus => {
  if (billingReady) {
    const plus = s.plus;
    const trialEnds = plus?.active && plus.trial && plus.expiresAt ? new Date(plus.expiresAt) : null;
    return { active: Boolean(plus?.active), trialEnds, renews: Boolean(plus?.willRenew) };
  }
  if (!s.trialStartedOn) return { active: false, trialEnds: null, renews: false };
  const end = localTrialEnd(s.trialStartedOn);
  return { active: true, trialEnds: end > now ? end : null, renews: true };
};

/** True while the person can use everything in SayHallelujah Plus. */
export const useHasPlus = (): boolean => useApp((s) => planStatus(s).active);

/* ---------- Prices ---------- */

export type Plans = { plans: Record<PlanId, PlanInfo>; savings: number };

/** Plan prices from the App Store, falling back to the list prices until they load. */
export const usePlans = (): Plans => {
  const [plans, setPlans] = useState<Plans>({ plans: FALLBACK_PLANS, savings: FALLBACK_SAVINGS });

  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const prices = await loadStorePrices();
        const yearly = prices.yearly;
        const monthly = prices.monthly;
        if (!live || !yearly || !monthly) return;
        setPlans({
          plans: {
            yearly: { ...FALLBACK_PLANS.yearly, price: yearly.price, detail: yearly.perMonth ? `Just ${yearly.perMonth} a month` : 'Billed once a year' },
            monthly: { ...FALLBACK_PLANS.monthly, price: monthly.price },
          },
          savings: Math.round((1 - yearly.amount / (monthly.amount * MONTHS_PER_YEAR)) * PERCENT),
        });
      } catch (error) {
        console.warn('Could not load prices', error);
      }
    };
    load();
    return () => {
      live = false;
    };
  }, []);

  return plans;
};

/* ---------- Actions ---------- */

const problem = (error: unknown): string => (error instanceof Error ? error.message : 'Please check your connection and try again.');

/** Starts the free trial on the chosen plan. False when the person backs out. */
export const startTrial = async (plan: PlanId): Promise<boolean> => {
  if (!billingReady) {
    actions.startTrial();
    return true;
  }
  try {
    const status = await buyPlan(plan);
    if (!status) return false;
    actions.setPlus(status);
    actions.startTrial();
    return status.active;
  } catch (error) {
    Alert.alert('Could not start your trial', problem(error));
    return false;
  }
};

export const restorePurchases = async (): Promise<void> => {
  if (!billingReady) {
    Alert.alert('Restore purchases', 'No past purchases were found for this Apple ID.');
    return;
  }
  try {
    const status = await restorePlan();
    actions.setPlus(status);
    Alert.alert('Restore purchases', status.active ? 'Welcome back! SayHallelujah Plus is active.' : 'No past purchases were found for this Apple ID.');
  } catch (error) {
    Alert.alert('Could not restore', problem(error));
  }
};

/** Opens Apple's page for this subscription, where it can be changed or cancelled. */
export const manageSubscription = async (): Promise<void> => {
  try {
    if (billingReady) await manageInStore();
    else await Linking.openURL(APPLE_SUBSCRIPTIONS);
  } catch {
    await Linking.openURL(APPLE_SUBSCRIPTIONS);
  }
};

/* ---------- Keeping things in step ---------- */

const trialSignature = (s: AppState): string => {
  const status = planStatus(s);
  return JSON.stringify([status.trialEnds?.getTime() ?? null, status.renews]);
};

/**
 * Starts RevenueCat, follows the signed-in account, and keeps the
 * "trial ends in 2 days" heads-up scheduled. Runs once at the root of the app.
 */
export const usePlusSync = (): void => {
  useEffect(() => {
    startBilling(actions.setPlus);

    const auth = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      const saved = user && !user.is_anonymous ? user.id : null;
      if (event === 'SIGNED_OUT' || saved) setTimeout(() => linkBillingAccount(saved), 0);
    });

    let signature = '';
    const check = () => {
      const next = trialSignature(getState());
      if (next === signature) return;
      signature = next;
      const status = planStatus(getState());
      syncTrialWarning(status.renews ? status.trialEnds : null);
    };
    check();
    const store = subscribe(check);
    // Notifications may have been turned on in Settings since the last check.
    const phone = PhoneState.addEventListener('change', (next) => {
      if (next !== 'active') return;
      signature = '';
      check();
    });

    return () => {
      auth.data.subscription.unsubscribe();
      store();
      phone.remove();
    };
  }, []);
};

/* ---------- Links ---------- */

export const LINKS = {
  terms: 'https://sayhallelujah.app/terms',
  privacy: 'https://sayhallelujah.app/privacy',
  support: 'https://sayhallelujah.app/support',
} as const;

export const openLink = (url: string): void => {
  WebBrowser.openBrowserAsync(url);
};
