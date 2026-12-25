import { Screen } from '@/components/Controls';
import { T } from '@/components/T';
import { TopicTiles } from '@/components/TopicTiles';
import { colors } from '@/theme';

export default function Topics() {
  return (
    <Screen>
      <T color={colors.muted}>Your daily verse and prayer follow these topics.</T>
      <TopicTiles />
    </Screen>
  );
}
