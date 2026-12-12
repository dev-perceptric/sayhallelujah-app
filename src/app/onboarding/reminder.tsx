import { View } from 'react-native';

import { Option } from '@/components/Controls';
import { QuizStep } from '@/components/Onboarding';
import { REMINDER_TIMES } from '@/data/options';
import { actions, useApp } from '@/store/app';
import { space } from '@/theme';

export default function Reminder() {
  const reminderTime = useApp((s) => s.reminderTime);
  return (
    <QuizStep step={3} title="When should we remind you?" body="A gentle nudge, once a day. You choose whether to allow notifications later." next="/onboarding/bible">
      <View style={{ gap: space.md }}>
        {REMINDER_TIMES.map((item) => (
          <Option key={item.time} title={item.time} detail={item.detail} selected={reminderTime === item.time} onPress={() => actions.setReminderTime(item.time)} />
        ))}
      </View>
    </QuizStep>
  );
}
