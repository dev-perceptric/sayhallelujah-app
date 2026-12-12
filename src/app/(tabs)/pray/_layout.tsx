import { Stack } from 'expo-router';

import { stackHeader } from '@/theme';

export default function PrayStack() {
  return (
    <Stack screenOptions={stackHeader}>
      <Stack.Screen name="index" options={{ title: 'Pray', headerLargeTitleEnabled: true }} />
    </Stack>
  );
}
