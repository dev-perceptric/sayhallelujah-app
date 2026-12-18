import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, Screen, SectionHeader } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { fromKey, monthGrid, monthName, shortDay, todayKey } from '@/lib/dates';
import { useStreak } from '@/lib/streak';
import { useAccount } from '@/services/account';
import { useApp } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAYS_PER_WEEK = WEEKDAYS.length;
const PERCENT = 100;
const CELL_WIDTH = `${PERCENT / DAYS_PER_WEEK}%` as const;
const JOURNAL_PREVIEW = 2;

function Stat({ value, label, right, bottom }: { value: string; label: string; right?: boolean; bottom?: boolean }) {
  return (
    <View style={[styles.stat, !right && styles.statRight, !bottom && styles.statBottom]} accessible accessibilityLabel={`${label}: ${value}`}>
      <T variant="title">{value}</T>
      <T variant="caption" color={colors.muted}>{label}</T>
    </View>
  );
}

export default function Me() {
  const today = todayKey();
  const streak = useStreak();
  const minutes = useApp((s) => s.minutesPrayed);
  const prayedFor = useApp((s) => s.prayedFor.length);
  const gratitude = useApp((s) => s.gratitude);
  const grid = monthGrid(today);
  const account = useAccount();

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Press accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/me/settings')} style={styles.headerBtn}>
              <Icon name="gear" />
            </Press>
          ),
        }}
      />
      <Screen>
        {account.ready && !account.saved ? (
          <Card onPress={() => router.push('/account')} label="Save your account" style={styles.save}>
            <T style={styles.saveEmoji} accessible={false}>💛</T>
            <View style={styles.flex}>
              <T variant="headline">Save your account</T>
              <T variant="sub" color={colors.muted}>Keep your Prayer Wall posts if you change phones. Takes 10 seconds.</T>
            </View>
            <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
          </Card>
        ) : null}
        <View style={styles.stats}>
          <Stat value={`${streak.current}`} label="Day streak" />
          <Stat value={`${streak.longest}`} label="Longest streak" right />
          <Stat value={`${minutes}`} label="Minutes prayed" bottom />
          <Stat value={`${prayedFor}`} label="People prayed for" right bottom />
        </View>

        <Card style={styles.grace}>
          <Icon name="heart" color={colors.sageText} />
          <View style={styles.flex}>
            <T variant="headline">Grace days left: {streak.graceLeft}</T>
            <T variant="sub" color={colors.muted}>Miss a day? We cover up to two a month so your streak stays alive.</T>
          </View>
        </Card>

        <SectionHeader title={monthName(today)} action="Weekly recap" onAction={() => router.push('/recap')} />
        <Card>
          <View style={styles.month}>
            {WEEKDAYS.map((day, index) => (
              <View key={`${day}${index}`} style={styles.cell}>
                <T variant="caption" color={colors.muted}>{day}</T>
              </View>
            ))}
            {grid.map((day, index) => {
              if (!day) return <View key={`blank${index}`} style={styles.cell} />;
              const prayed = streak.prayed.has(day);
              const grace = streak.grace.has(day);
              const label = `${shortDay(day, today)}${prayed ? ', prayed' : ''}${grace ? ', grace day' : ''}`;
              return (
                <View key={day} style={styles.cell} accessible accessibilityLabel={label}>
                  <View style={[styles.dot, prayed && styles.dotPrayed, grace && styles.dotGrace, day === today && styles.dotToday]}>
                    <T variant="caption" color={prayed ? colors.onInk : colors.ink}>{fromKey(day).getDate()}</T>
                  </View>
                </View>
              );
            })}
          </View>
        </Card>

        <SectionHeader title="Gratitude journal" action="See all" onAction={() => router.push('/me/journal')} />
        {gratitude.length === 0 ? (
          <Card onPress={() => router.push('/gratitude')} label="Write your first gratitude entry">
            <T color={colors.muted}>Nothing yet. Tap to write one thing you are thankful for.</T>
          </Card>
        ) : (
          <Card style={styles.journal}>
            {gratitude.slice(0, JOURNAL_PREVIEW).map((entry, index) => (
              <View key={entry.id} style={[styles.entry, index > 0 && styles.entryLine]}>
                <T variant="caption" color={colors.muted}>{shortDay(entry.day, today)}</T>
                <T variant="quote">{entry.text}</T>
              </View>
            ))}
          </Card>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.card, borderRadius: radius.md, overflow: 'hidden' },
  stat: { width: '50%', padding: space.lg, gap: space.xxs },
  statRight: { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: colors.line },
  statBottom: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  journal: { paddingVertical: 0 },
  entry: { gap: space.xxs, paddingVertical: space.lg },
  entryLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  save: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.peach, borderColor: colors.peach },
  saveEmoji: { fontSize: size.iconLarge, lineHeight: size.iconLarge + space.sm },
  grace: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.sageSoft, borderColor: colors.sageSoft },
  month: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.xs },
  cell: { width: CELL_WIDTH, alignItems: 'center', justifyContent: 'center', minHeight: size.day },
  dot: { width: size.day - space.xs, height: size.day - space.xs, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  dotPrayed: { backgroundColor: colors.ink },
  dotGrace: { backgroundColor: colors.sageSoft },
  dotToday: { borderWidth: size.border, borderColor: colors.sage },
  semibold: { fontFamily: fonts.sansSemibold },
});
