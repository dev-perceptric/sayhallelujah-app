import { Stack } from 'expo-router';

import { Screen } from '@/components/Controls';
import { HolyDayRow } from '@/components/HolyDays';
import { T } from '@/components/T';
import { holyDaysAhead } from '@/lib/holyDays';
import { useToday } from '@/lib/useToday';
import { colors } from '@/theme';

/** The next year of holy days, soonest first. */
export default function HolyDays() {
  const today = useToday();
  return (
    <>
      <Stack.Screen options={{ title: 'Holy days' }} />
      <Screen>
        <T color={colors.muted}>Tap a day to see what it means, read a verse and send a card.</T>
        {holyDaysAhead(today).map((item) => <HolyDayRow key={item.day} item={item} today={today} framed />)}
      </Screen>
    </>
  );
}
