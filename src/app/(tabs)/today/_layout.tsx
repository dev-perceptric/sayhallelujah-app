import { Stack } from 'expo-router';

import { greeting } from '@/lib/dates';
import { stackHeader } from '@/theme';

export default function TodayStack() {
  return (
    <Stack screenOptions={stackHeader}>
      <Stack.Screen name="index" options={{ title: greeting(), headerLargeTitleEnabled: true }} />
    </Stack>
  );
}
