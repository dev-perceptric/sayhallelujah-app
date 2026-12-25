import { QuizStep } from '@/components/Onboarding';
import { TopicTiles } from '@/components/TopicTiles';
import { useApp } from '@/store/app';

export default function Topics() {
  const picked = useApp((s) => s.topics.length);
  return (
    <QuizStep
      step={1}
      title="What are you bringing to God right now?"
      body="Pick as many as you like. We'll shape your verses and prayers around them."
      next="/onboarding/minutes"
      canContinue={picked > 0}>
      <TopicTiles />
    </QuizStep>
  );
}
