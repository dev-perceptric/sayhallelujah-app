import { Chip, ChipRow } from '@/components/Controls';
import { QuizStep } from '@/components/Onboarding';
import { TOPICS } from '@/data/verses';
import { actions, useApp } from '@/store/app';

export default function Topics() {
  const topics = useApp((s) => s.topics);
  return (
    <QuizStep
      step={1}
      title="What are you bringing to God right now?"
      body="Pick as many as you like. We'll shape your verses and prayers around them."
      next="/onboarding/minutes"
      canContinue={topics.length > 0}>
      <ChipRow>
        {TOPICS.map((topic) => (
          <Chip key={topic} label={topic} selected={topics.includes(topic)} onPress={() => actions.toggleTopic(topic)} />
        ))}
      </ChipRow>
    </QuizStep>
  );
}
