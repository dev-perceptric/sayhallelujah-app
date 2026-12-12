import { Stack } from 'expo-router';

import { stackHeader } from '@/theme';

export default function TodayStack() {
  return (
    <Stack screenOptions={stackHeader}>
      <Stack.Screen name="index" options={{ headerShown: false, statusBarStyle: 'light', title: 'Today' }} />
    </Stack>
  );
}
