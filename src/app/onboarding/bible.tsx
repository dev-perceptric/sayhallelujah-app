import { View } from 'react-native';

import { Option } from '@/components/Controls';
import { QuizStep } from '@/components/Onboarding';
import { actions, useApp, type BibleVersion } from '@/store/app';
import { space } from '@/theme';

const VERSIONS: { id: BibleVersion; title: string; detail: string }[] = [
  { id: 'KJV', title: 'King James Version', detail: 'Classic, poetic language' },
  { id: 'WEB', title: 'World English Bible', detail: 'Modern and easy to read' },
];

export default function Bible() {
  const version = useApp((s) => s.version);
  return (
    <QuizStep step={4} title="Which Bible do you like to read?" body="Both are trusted English translations. You can switch anytime." next="/onboarding/ready">
      <View style={{ gap: space.md }}>
        {VERSIONS.map((item) => (
          <Option key={item.id} title={item.title} detail={item.detail} selected={version === item.id} onPress={() => actions.setVersion(item.id)} />
        ))}
      </View>
    </QuizStep>
  );
}
