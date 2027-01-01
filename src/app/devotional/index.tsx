import { router, Stack } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { addDays, shortDay, todayKey } from '@/lib/dates';
import { devotionalFor, monthDay } from '@/lib/devotional';
import { useHasPlus } from '@/services/purchases';
import { colors, size, space } from '@/theme';

const DAYS_BACK = 365;

/** Today's devotional and a year of earlier ones, newest first. */
export default function Devotionals() {
  const today = todayKey();
  const subscribed = useHasPlus();
  const days = Array.from({ length: DAYS_BACK }, (_, index) => addDays(today, -index));
  return (
    <>
      <Stack.Screen options={{ title: 'Daily devotional' }} />
      <FlatList
        data={days}
        keyExtractor={(day) => day}
        style={styles.root}
        contentContainerStyle={styles.list}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={subscribed ? undefined : <T color={colors.muted} style={styles.note}>{"Today's reading is always free. Earlier days come with Plus."}</T>}
        renderItem={({ item: day }) => {
          const locked = day !== today && !subscribed;
          const title = devotionalFor(monthDay(day))?.title ?? '';
          return (
            <Press
              accessibilityRole="button"
              accessibilityLabel={`${shortDay(day, today)}, ${title}${locked ? ', Plus' : ''}`}
              onPress={() => router.push(locked ? '/paywall' : `/devotional/${day}`)}
              style={styles.row}>
              <View style={styles.flex}>
                <T variant="headline">{title}</T>
                <T variant="sub" color={colors.muted}>{shortDay(day, today)}</T>
              </View>
              <Icon name={locked ? 'lock' : 'chevronRight'} size={size.iconSmall} color={colors.muted} />
            </Press>
          );
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  list: { padding: space.lg },
  note: { marginBottom: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: size.touch, paddingVertical: space.md },
  flex: { flex: 1, gap: space.xxs },
});
