import { Platform } from 'react-native';
import Purchases, { PURCHASES_ERROR_CODE, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import type { PlusStatus } from '@/store/app';

/**
 * RevenueCat runs the App Store subscription. The key is RevenueCat's public iOS SDK key,
 * set as EXPO_PUBLIC_REVENUECAT_IOS_KEY.
 */
const API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';

/** The entitlement set up in RevenueCat that unlocks SayHallelujah Plus. */
export const ENTITLEMENT = 'plus';

export const billingReady = Platform.OS === 'ios' && API_KEY.length > 0;

/** Without the key, a build on your own computer keeps a pretend trial. A real build never gives Plus away. */
export const localTrial = __DEV__ && !billingReady;

export type BillingPlan = 'yearly' | 'monthly';
export type StorePrice = { price: string; perMonth: string | null; amount: number };

const packages: Partial<Record<BillingPlan, PurchasesPackage>> = {};

const toStatus = (info: CustomerInfo): PlusStatus => {
  const plus = info.entitlements.active[ENTITLEMENT];
  return {
    active: Boolean(plus?.isActive),
    trial: plus?.periodType === 'TRIAL',
    expiresAt: plus?.expirationDate ?? null,
    willRenew: plus?.willRenew ?? false,
  };
};

let configured = false;

/** Starts RevenueCat once and reports the plan now and after every change. */
export const startBilling = async (onStatus: (status: PlusStatus) => void): Promise<void> => {
  if (!billingReady || configured) return;
  configured = true;
  Purchases.configure({ apiKey: API_KEY });
  Purchases.addCustomerInfoUpdateListener((info) => onStatus(toStatus(info)));
  try {
    onStatus(toStatus(await Purchases.getCustomerInfo()));
  } catch (error) {
    console.warn('Could not read the subscription', error);
  }
};

/** Prices from the App Store, in the person's own currency. */
export const loadStorePrices = async (): Promise<Partial<Record<BillingPlan, StorePrice>>> => {
  if (!billingReady) return {};
  const offerings = await Purchases.getOfferings();
  const current = offerings.current;
  if (current?.annual) packages.yearly = current.annual;
  if (current?.monthly) packages.monthly = current.monthly;
  const price = (pkg: PurchasesPackage | undefined): StorePrice | undefined =>
    pkg ? { price: pkg.product.priceString, perMonth: pkg.product.pricePerMonthString, amount: pkg.product.price } : undefined;
  return Object.fromEntries(
    (['yearly', 'monthly'] as const).map((plan) => [plan, price(packages[plan])]).filter(([, value]) => value !== undefined),
  );
};

const cancelled = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR;

/** Buys a plan. Returns null when the person closes Apple's sheet. */
export const buyPlan = async (plan: BillingPlan): Promise<PlusStatus | null> => {
  if (!packages[plan]) await loadStorePrices();
  const pkg = packages[plan];
  if (!pkg) throw new Error('This plan is not available right now. Please try again later.');
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return toStatus(customerInfo);
  } catch (error) {
    if (cancelled(error)) return null;
    throw error;
  }
};

export const restorePlan = async (): Promise<PlusStatus> => toStatus(await Purchases.restorePurchases());

/** Opens Apple's subscription page for this app, where the person can cancel. */
export const manageInStore = async (): Promise<void> => {
  await Purchases.showManageSubscriptions();
};

/** The ID RevenueCat knows this person by, so our server can check for Plus. */
export const billingId = async (): Promise<string | null> => (configured ? Purchases.getAppUserID() : null);

/** Ties the subscription to the saved account, so it follows the person to a new phone. */
export const linkBillingAccount = async (userId: string | null): Promise<void> => {
  if (!configured) return;
  try {
    if (userId) await Purchases.logIn(userId);
    else if (!(await Purchases.isAnonymous())) await Purchases.logOut();
  } catch (error) {
    console.warn('Could not link the subscription to this account', error);
  }
};
