import { PaywallView } from '@/components/PaywallView';
import { actions } from '@/store/app';

export default function OnboardingPaywall() {
  return <PaywallView onDone={() => actions.finishOnboarding(true)} onClose={() => actions.finishOnboarding(false)} closeLabel="Not now" />;
}
