import { router } from 'expo-router';
import { Alert } from 'react-native';

import { VERSION_NAMES } from '@/bible/queries';
import { Group, Row, Screen, ToggleRow } from '@/components/Controls';
import { BACKGROUNDS, MINUTE_CHOICES, REMINDER_TIMES, VOICES } from '@/data/options';
import { pick } from '@/lib/pick';
import { LINKS, openLink, restorePurchases, TRIAL_DAYS } from '@/services/purchases';
import { actions, useApp, type BibleVersion, type DailyMinutes } from '@/store/app';

const VERSIONS: BibleVersion[] = ['KJV', 'WEB'];
const minuteLabel = (minutes: DailyMinutes) => `${minutes} minutes`;

const confirmDelete = () =>
  Alert.alert(
    'Delete everything?',
    'This removes your streak, prayers, journal, highlights and notes from this phone. You can\'t undo it.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: actions.deleteEverything },
    ],
  );

export default function Settings() {
  const state = useApp((s) => s);
  const { reminders } = state;
  const subscribed = Boolean(state.trialStartedOn);

  return (
    <Screen>
      <Group title="Reminders" footer={`Daily reminder at ${state.reminderTime}. Notifications turn on in the next update.`}>
        <Row title="Time" value={state.reminderTime} onPress={() => pick('Remind me at', REMINDER_TIMES.map((item) => item.time), actions.setReminderTime)} />
        <ToggleRow title="Morning prayer" value={reminders.morning} onChange={(on) => actions.setReminder('morning', on)} />
        <ToggleRow title="Evening reflection" value={reminders.evening} onChange={(on) => actions.setReminder('evening', on)} />
        <ToggleRow title="Someone prayed for you" value={reminders.wall} onChange={(on) => actions.setReminder('wall', on)} last />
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

      <Group footer="Your data lives on this phone. Deleting it can't be undone.">
        <Row title="Delete everything" danger onPress={confirmDelete} last />
      </Group>
    </Screen>
  );
}
