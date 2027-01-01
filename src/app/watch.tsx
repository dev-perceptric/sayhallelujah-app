import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip, ChipRow, Screen } from '@/components/Controls';
import { PickCard } from '@/components/PickCard';
import { T } from '@/components/T';
import { PICK_TOPICS, type PickTopic } from '@/lib/picks';
import { usePicks } from '@/services/picks';
import { colors, space } from '@/theme';

/** Hand-picked worship songs and faith films, by topic. */
export default function Watch() {
  const [topic, setTopic] = useState<PickTopic>(PICK_TOPICS[0]);
  const picks = usePicks().filter((pick) => pick.topic === topic);
  return (
    <>
      <Stack.Screen options={{ title: 'Songs and films' }} />
      <Screen>
        <T color={colors.muted}>Worship songs and faith films, picked for how you feel today.</T>
        <ChipRow scroll>
          {PICK_TOPICS.map((item) => <Chip key={item} label={item} selected={topic === item} onPress={() => setTopic(item)} />)}
        </ChipRow>
        <View style={styles.grid}>
          {picks.map((pick) => <PickCard key={pick.id} pick={pick} />)}
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', rowGap: space.xxl, marginTop: space.sm },
});
