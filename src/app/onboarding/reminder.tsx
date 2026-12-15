import { router } from 'expo-router';
import { View } from 'react-native';

import { Option } from '@/components/Controls';
import { QuizStep } from '@/components/Onboarding';
import { REMINDER_TIMES } from '@/data/options';
import { clockLabel } from '@/lib/clock';
import { askForReminders } from '@/services/reminders';
import { actions, useApp } from '@/store/app';
import { space } from '@/theme';

const NEXT = '/onboarding/bible';

export default function Reminder() {
  const on = useApp((s) => s.reminders.morning);
  const time = useApp((s) => s.prayerTimes[0]);
  const sameTime = useApp((s) => s.sameTime);

  /** The system prompt shows right after this screen explains why, and only if the person wants reminders. */
  const next = async () => {
    if (on) await askForReminders();
    router.push(NEXT);
  };

  return (
    <QuizStep
      step={3}
      title="When should we remind you?"
      body="A gentle nudge once a day, skipped on days you've already prayed. Next, your phone will ask to allow notifications."
      next={NEXT}
      onContinue={next}
    >
      <View style={{ gap: space.md }}>
        {REMINDER_TIMES.map((item) => (
          <Option
            key={item.time}
            title={clockLabel(item.time)}
            detail={item.detail}
            selected={on && sameTime && time === item.time}
            onPress={() => actions.setPrayerTimeForAll(item.time)}
          />
        ))}
        <Option title="No reminders" detail="You can turn them on later in Settings" selected={!on} onPress={() => actions.setReminder('morning', false)} />
      </View>
    </QuizStep>
  );
}
