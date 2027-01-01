import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { holyDaySoon, whenLabel, type DatedHolyDay } from '@/lib/holyDays';
import type { DayKey } from '@/lib/dates';
import { colors, radius, size, space } from '@/theme';
import { Arch } from './Arch';
import { Icon } from './Icon';
import { Press } from './Press';
import { T } from './T';

/** One holy day in a list. Opens what it means. */
export function HolyDayRow({ item, today, framed }: { item: DatedHolyDay; today: DayKey; framed?: boolean }) {
  const when = whenLabel(item.day, today);
  return (
    <Press accessibilityRole="button" accessibilityLabel={`${item.name}, ${when}. ${item.line}`} onPress={() => router.push(`/holy-day/${item.day}`)} style={[styles.row, framed && styles.framed]}>
      <Arch photo={item.photo} width={size.touch} height={size.thumb} />
      <View style={styles.flex}>
        <T variant="label" color={colors.accentText}>{when}</T>
        <T variant="headline">{item.name}</T>
        <T variant="sub" color={colors.muted}>{item.line}</T>
      </View>
      <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
    </Press>
  );
}

/** Shows on Today from three days before a holy day. */
export function HolyDaySoonCard({ today }: { today: DayKey }) {
  const soon = holyDaySoon(today);
  return soon ? <HolyDayRow item={soon} today={today} framed /> : null;
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  framed: { paddingHorizontal: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
});
