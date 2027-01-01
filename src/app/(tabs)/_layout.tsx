import { NativeTabs } from 'expo-router/native-tabs';

import { colors, fonts } from '@/theme';

export default function TabsLayout() {
  return (
    <NativeTabs
      tintColor={colors.accentText}
      iconColor={{ default: colors.muted, selected: colors.accentText }}
      labelStyle={{ default: { fontFamily: fonts.sansMedium, color: colors.muted }, selected: { fontFamily: fonts.sansMedium, color: colors.accentText } }}
      backgroundColor={colors.card}
      minimizeBehavior="never">
      <NativeTabs.Trigger name="today">
        <NativeTabs.Trigger.Label>Today</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pray">
        <NativeTabs.Trigger.Label>Pray</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'hands.and.sparkles', selected: 'hands.and.sparkles.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="library">
        <NativeTabs.Trigger.Label>Library</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'books.vertical', selected: 'books.vertical.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="bible">
        <NativeTabs.Trigger.Label>Bible</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="me">
        <NativeTabs.Trigger.Label>Me</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
