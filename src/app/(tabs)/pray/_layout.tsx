import { Stack } from 'expo-router';

import { stackHeader } from '@/theme';

export default function PrayStack() {
  return (
    <Stack screenOptions={stackHeader}>
      <Stack.Screen name="index" options={{ headerShown: false, statusBarStyle: 'light', title: 'Pray' }} />
    </Stack>
  );
}
