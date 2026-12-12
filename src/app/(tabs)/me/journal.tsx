import { router, Stack } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Empty, Screen } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { shortDay, todayKey } from '@/lib/dates';
import { useApp } from '@/store/app';
import { colors, size } from '@/theme';

export default function Journal() {
  const entries = useApp((s) => s.gratitude);
  const today = todayKey();
  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Write today's entry" onPress={() => router.push('/gratitude')} style={styles.headerBtn}>
              <Icon name="pencil" />
            </Pressable>
          ),
        }}
      />
      <Screen>
        {entries.length === 0 ? (
          <Empty title="Your journal is empty" body="Each day, write one thing you are thankful for. It adds up.">
            <Button label="Write today's entry" variant="outline" onPress={() => router.push('/gratitude')} />
          </Empty>
        ) : (
          entries.map((entry) => (
            <Card key={entry.id}>
              <T variant="caption" color={colors.muted}>{shortDay(entry.day, today)}</T>
              <T variant="quote">{entry.text}</T>
            </Card>
          ))
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
});
