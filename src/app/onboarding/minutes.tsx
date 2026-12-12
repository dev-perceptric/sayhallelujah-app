import { View } from 'react-native';

import { Option } from '@/components/Controls';
import { QuizStep } from '@/components/Onboarding';
import { MINUTE_CHOICES } from '@/data/options';
import { actions, useApp } from '@/store/app';
import { space } from '@/theme';

export default function Minutes() {
  const minutes = useApp((s) => s.minutes);
  return (
    <QuizStep step={2} title="How much time do you have each morning?" body="You can change this anytime." next="/onboarding/reminder">
      <View style={{ gap: space.md }}>
        {MINUTE_CHOICES.map((choice) => (
          <Option key={choice.minutes} title={`${choice.minutes} minutes`} detail={choice.detail} selected={minutes === choice.minutes} onPress={() => actions.setMinutes(choice.minutes)} />
        ))}
      </View>
    </QuizStep>
  );
}
