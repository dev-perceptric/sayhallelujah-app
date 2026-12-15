import { Stack } from 'expo-router';

import { stackHeader } from '@/theme';

export default function MeStack() {
  return (
    <Stack screenOptions={stackHeader}>
      <Stack.Screen name="index" options={{ title: 'Me', headerLargeTitleEnabled: true }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      <Stack.Screen name="reminders" options={{ title: 'Reminders' }} />
      <Stack.Screen name="journal" options={{ title: 'Gratitude journal' }} />
      <Stack.Screen name="topics" options={{ title: 'My topics' }} />
      <Stack.Screen name="blocked" options={{ title: 'Blocked people' }} />
      <Stack.Screen name="review" options={{ title: 'Review requests' }} />
    </Stack>
  );
}
