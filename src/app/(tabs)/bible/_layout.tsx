import { Stack } from 'expo-router';

import { ExploreButton } from '@/components/ExploreMenu';
import { stackHeader } from '@/theme';

export default function BibleStack() {
  return (
    <Stack screenOptions={stackHeader}>
      <Stack.Screen name="index" options={{ title: 'Bible', headerLeft: () => <ExploreButton /> }} />
      <Stack.Screen name="search" options={{ title: 'Search', headerLargeTitle: false }} />
      <Stack.Screen name="books" options={{ title: 'Books', presentation: 'modal', headerLargeTitleEnabled: false }} />
    </Stack>
  );
}
