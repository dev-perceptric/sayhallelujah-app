import { Chip, ChipRow, Screen } from '@/components/Controls';
import { T } from '@/components/T';
import { TOPICS } from '@/data/verses';
import { actions, useApp } from '@/store/app';
import { colors } from '@/theme';

export default function Topics() {
  const topics = useApp((s) => s.topics);
  return (
    <Screen>
      <T color={colors.muted}>Your daily verse and prayer follow these topics.</T>
      <ChipRow>
        {TOPICS.map((topic) => (
          <Chip key={topic} label={topic} selected={topics.includes(topic)} onPress={() => actions.toggleTopic(topic)} />
        ))}
      </ChipRow>
    </Screen>
  );
}
