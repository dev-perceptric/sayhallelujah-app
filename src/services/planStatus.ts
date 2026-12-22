import { localTrialEnd } from '@/lib/trial';
import type { AppState } from '@/store/app';
import { billingReady } from './billing';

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
