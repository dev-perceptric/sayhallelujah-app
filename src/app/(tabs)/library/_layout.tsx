import { Stack } from 'expo-router';

import { stackHeader } from '@/theme';

export default function LibraryStack() {
  return (
    <Stack screenOptions={stackHeader}>
      <Stack.Screen name="index" options={{ title: 'Library', headerLargeTitleEnabled: true }} />
    </Stack>
  );
}
