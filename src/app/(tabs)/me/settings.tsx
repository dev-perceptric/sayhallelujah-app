import { router } from 'expo-router';
import { Alert } from 'react-native';

import { VERSION_NAMES } from '@/bible/queries';
import { Group, Row, Screen } from '@/components/Controls';
import { BACKGROUNDS, MINUTE_CHOICES, VOICES } from '@/data/options';
import { clockLabel } from '@/lib/clock';
import { pick } from '@/lib/pick';
import { useIsModerator } from '@/lib/useModerator';
import { useAccount } from '@/services/account';
import { LINKS, openLink, restorePurchases, TRIAL_DAYS } from '@/services/purchases';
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

const deleteAll = async () => {
  try {
    await deleteServerAccount();
    actions.deleteEverything();
  } catch {
    Alert.alert('Could not delete your account', 'Check your connection and try again. Nothing was deleted.');
  }
};

const confirmDelete = () =>
  Alert.alert(
    'Delete your account?',
    "This deletes your account and Prayer Wall posts, plus your streak, prayers, journal, highlights and notes on this phone. You can't undo it.",
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteAll },
    ],
  );

export default function Settings() {
  const state = useApp((s) => s);
  const subscribed = Boolean(state.trialStartedOn);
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
        <Row title="Voice" value={state.voice} onPress={() => pick('Voice', VOICES, actions.setVoice)} />
        <Row title="Background sound" value={state.background} onPress={() => pick('Background sound', BACKGROUNDS, actions.setBackground)} />
        <Row title="My topics" value={`${state.topics.length}`} onPress={() => router.push('/me/topics')} last />
      </Group>

      <Group title="Prayer Wall" footer="People you block are never told.">
        <Row title="Blocked people" onPress={() => router.push('/me/blocked')} last={!moderator} />
        {moderator ? <Row title="Review requests 🕊️" onPress={() => router.push('/me/review')} last /> : null}
      </Group>

      <Group title="Bible" footer={VERSION_NAMES[state.version]}>
        <Row title="Version" value={state.version} onPress={() => pick('Bible version', VERSIONS, actions.setVersion)} last />
      </Group>

      <Group title="Subscription">
        <Row title="SayHallelujah Plus" value={subscribed ? 'Active' : `${TRIAL_DAYS}-day free trial`} onPress={() => router.push('/paywall')} />
        <Row title="Restore purchases" onPress={restorePurchases} last />
      </Group>

      <Group title="About">
        <Row title="Help and support" onPress={() => openLink(LINKS.support)} />
        <Row title="Privacy policy" onPress={() => openLink(LINKS.privacy)} />
        <Row title="Terms of use" onPress={() => openLink(LINKS.terms)} last />
      </Group>

      <Group footer="Deletes your account, your Prayer Wall posts and everything on this phone.">
        <Row title="Delete account" danger onPress={confirmDelete} last />
      </Group>
    </Screen>
  );
}
