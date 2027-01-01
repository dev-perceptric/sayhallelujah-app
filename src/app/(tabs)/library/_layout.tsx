import { Stack } from 'expo-router';

import { ExploreButton } from '@/components/ExploreMenu';
import { stackHeader } from '@/theme';

export default function LibraryStack() {
  return (
    <Stack screenOptions={stackHeader}>
      <Stack.Screen name="index" options={{ title: 'Library', headerLargeTitleEnabled: true, headerLeft: () => <ExploreButton /> }} />
    </Stack>
  );
}
