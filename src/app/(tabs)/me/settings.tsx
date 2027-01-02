import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';

import { VERSION_NAMES } from '@/bible/queries';
import { Group, Row, Screen, ToggleRow } from '@/components/Controls';
import { APPEARANCE_LABELS, APPEARANCES, BACKGROUNDS, MINUTE_CHOICES } from '@/data/options';
import { useVoice } from '@/lib/voice';
import { clockLabel } from '@/lib/clock';
import { pick } from '@/lib/pick';
import { useIsModerator } from '@/lib/useModerator';
import { useAccount, unlinkApple } from '@/services/account';
import { connectHealth } from '@/services/health';
import { LINKS, manageSubscription, openLink, planStatus, type PlanStatus, restorePurchases, TRIAL_DAYS, TRIAL_WARNING_DAYS } from '@/services/purchases';
import { trialEndLabel } from '@/lib/trial';
import { deleteServerAccount } from '@/services/wall';
import { actions, DEFAULT_PRAYER_TIME, useApp, type AppState, type BibleVersion, type DailyMinutes } from '@/store/app';

const VERSIONS: BibleVersion[] = ['KJV', 'WEB'];
const minuteLabel = (minutes: DailyMinutes) => `${minutes} minutes`;
const WEEKDAYS = 7;

const reminderSummary = (s: AppState): string => {
  if (!s.reminders.morning) return 'Off';
  const days = s.prayerDays.filter(Boolean).length;
  const first = s.prayerTimes[Math.max(s.prayerDays.findIndex(Boolean), 0)] ?? DEFAULT_PRAYER_TIME;
  const time = s.sameTime ? clockLabel(first) : 'Custom times';
  return days === WEEKDAYS ? time : `${time}, ${days} days`;
};

const planValue = (plan: PlanStatus): string => {
  if (!plan.active) return `${TRIAL_DAYS}-day free trial`;
  return plan.trialEnds ? 'Free trial' : 'Active';
};

const planFooter = (plan: PlanStatus): string | undefined => {
  if (!plan.active) return undefined;
  if (plan.trialEnds && plan.renews) {
    return `Your trial ends ${trialEndLabel(plan.trialEnds)}. Cancel before then and you won't be charged. We'll remind you ${TRIAL_WARNING_DAYS} days before.`;
  }
  if (plan.trialEnds) return `Your trial ends ${trialEndLabel(plan.trialEnds)}. It won't renew.`;
  return plan.renews ? 'Renews until you cancel. Cancel anytime in two taps.' : "Your plan is cancelled and won't renew.";
};

const toggleHealth = async (on: boolean) => {
  if (!on) {
    actions.setReminder('health', false);
    return;
  }
  if (await connectHealth()) {
    actions.setReminder('health', true);
    return;
  }
  Alert.alert(
    'Apple Health is not connected',
    'Open the Health app, tap your picture, then Apps, SayHallelujah, and turn on Mindful Minutes. Apple Health also needs the App Store version of SayHallelujah.',
  );
};

const chooseAppearance = () =>
  pick(
    'Appearance',
    APPEARANCES.map((choice) => APPEARANCE_LABELS[choice]),
    (label) => {
      const match = APPEARANCES.find((choice) => APPEARANCE_LABELS[choice] === label);
      if (match) actions.setAppearance(match);
    },
  );

const deleteAll = async () => {
  const apple = await unlinkApple();
  if (apple === 'cancelled') {
    Alert.alert('Your account was not deleted', 'Apple needs to check it is you first. Tap Delete account to try again.');
    return;
  }
  try {
    await deleteServerAccount();
    actions.deleteEverything();
    if (apple === 'failed') {
      Alert.alert('Your account is deleted', 'To remove SayHallelujah from your Apple account too, open iPhone Settings, tap your name, then Sign in with Apple.');
    }
  } catch {
    Alert.alert('Could not delete your account', 'Check your connection and try again. Nothing was deleted.');
  }
};

const confirmDelete = () =>
  Alert.alert(
    'Delete your account?',
    "This deletes your account, Prayer Wall posts and circle requests, plus your streak, prayers, journal, highlights and notes on this phone. You can't undo it.",
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteAll },
    ],
  );

export default function Settings() {
  const state = useApp((s) => s);
  const voice = useVoice();
  const plan = planStatus(state);
  const account = useAccount();
  const accountLabel = account.provider === 'apple' ? 'Apple' : (account.email ?? 'Email');
  const moderator = useIsModerator();

  return (
    <Screen>
      <Group title="Account" footer={account.saved ? undefined : 'Save your account with Apple or email to keep your Prayer Wall posts on a new phone.'}>
        <Row title={account.saved ? 'Signed in' : 'Save your account'} value={account.saved ? accountLabel : 'Not saved'} onPress={() => router.push('/account')} last />
      </Group>

      <Group title="Reminders">
        <Row title="Daily prayer 🔔" value={reminderSummary(state)} onPress={() => router.push('/me/reminders')} last />
      </Group>

      <Group title="Prayer">
        <Row
          title="Daily goal"
          value={minuteLabel(state.minutes)}
          onPress={() =>
            pick('Daily goal', MINUTE_CHOICES.map((choice) => minuteLabel(choice.minutes)), (label) => {
              const match = MINUTE_CHOICES.find((choice) => minuteLabel(choice.minutes) === label);
              if (match) actions.setMinutes(match.minutes);
            })
          }
        />
        <Row title="Voice" value={voice} onPress={() => router.push('/voice')} />
        <Row title="Background sound" value={state.background} onPress={() => pick('Background sound', BACKGROUNDS, actions.setBackground)} />
        <Row title="My topics" value={`${state.topics.length}`} onPress={() => router.push('/me/topics')} last />
      </Group>

      {Platform.OS === 'ios' ? (
        <Group title="Apple Health" footer="Saves your prayer time as Mindful Minutes. SayHallelujah never reads your health data.">
          <ToggleRow title="Save Mindful Minutes ❤️" value={state.reminders.health} onChange={toggleHealth} last />
        </Group>
      ) : null}

      <Group title="Prayer Wall and circles" footer="People you block are never told.">
        <Row title="Blocked people" onPress={() => router.push('/me/blocked')} last={!moderator} />
        {moderator ? <Row title="Review requests 🕊️" onPress={() => router.push('/me/review')} last /> : null}
      </Group>

      <Group title="Display" footer="Match phone follows your iPhone's light and dark setting.">
        <Row title="Appearance" value={APPEARANCE_LABELS[state.appearance]} onPress={chooseAppearance} last />
      </Group>

      <Group title="Bible" footer={VERSION_NAMES[state.version]}>
        <Row title="Version" value={state.version} onPress={() => pick('Bible version', VERSIONS, actions.setVersion)} last />
      </Group>

      <Group title="Subscription" footer={planFooter(plan)}>
        <Row title="SayHallelujah Plus" value={planValue(plan)} onPress={plan.active ? manageSubscription : () => router.push('/paywall')} />
        {plan.active ? <Row title="Manage or cancel" onPress={manageSubscription} /> : null}
        <Row title="Restore purchases" onPress={restorePurchases} last />
      </Group>

      <Group title="About">
        <Row title="Help and support" onPress={() => openLink(LINKS.support)} />
        <Row title="Privacy policy" onPress={() => openLink(LINKS.privacy)} />
        <Row title="Terms of use" onPress={() => openLink(LINKS.terms)} last />
      </Group>

      <Group footer="Deletes your account, your Prayer Wall posts, your circle requests and everything on this phone.">
        <Row title="Delete account" danger onPress={confirmDelete} last />
      </Group>
    </Screen>
  );
}
