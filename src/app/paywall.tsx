import { router } from 'expo-router';

import { PaywallView } from '@/components/PaywallView';

export default function Paywall() {
  return <PaywallView onDone={() => router.back()} onClose={() => router.back()} closeLabel="Close" />;
}
