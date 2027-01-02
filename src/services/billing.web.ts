import type { PlusStatus } from '@/store/app';

/** The web preview has no App Store. It keeps the local trial so the paywall can still be tried. */

export const ENTITLEMENT = 'plus';

export const billingReady = false;

export const localTrial = true;

export type BillingPlan = 'yearly' | 'monthly';
export type StorePrice = { price: string; perMonth: string | null; amount: number };

export const startBilling = async (_onStatus: (status: PlusStatus) => void): Promise<void> => undefined;

export const loadStorePrices = async (): Promise<Partial<Record<BillingPlan, StorePrice>>> => ({});

export const buyPlan = async (_plan: BillingPlan): Promise<PlusStatus | null> => null;

export const restorePlan = async (): Promise<PlusStatus> => ({ active: false, trial: false, expiresAt: null, willRenew: false });

export const manageInStore = async (): Promise<void> => undefined;

export const billingId = async (): Promise<string | null> => null;

export const linkBillingAccount = async (_userId: string | null): Promise<void> => undefined;
