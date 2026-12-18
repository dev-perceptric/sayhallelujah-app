import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { todayKey, weekOf, type DayKey } from '@/lib/dates';
import { lastWeek, plural, recapHeadline, recapNote, recapToShow, recapTopicLine, weekLabel, weekRecap, type WeekRecap } from '@/lib/recap';
import { useApp } from '@/store/app';
import { colors, fonts, motion, radius, size, space } from '@/theme';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
const STEP_MS = 90;
const BIG_NUMBER = 34;

type Which = 'this' | 'last';
const WEEKS: { value: Which; label: string }[] = [
  { value: 'this', label: 'This week' },
  { value: 'last', label: 'Last week' },
];

const shareText = (recap: WeekRecap, thisWeek: boolean): string => {
  const when = thisWeek ? 'this week' : 'last week';
  const topic = recap.topTopic ? ` My top topic was ${recap.topTopic}.` : '';
  return `I prayed ${recap.daysPrayed} ${plural(recap.daysPrayed, 'day', 'days')} ${when} 🙏${topic} Praying daily with SayHallelujah. sayhallelujah.app`;
};

function Stat({ value, label, order }: { value: number; label: string; order: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(order * STEP_MS).duration(motion.slow)} style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <T style={styles.number} color={colors.white}>{value}</T>
      <T variant="caption" color={colors.white}>{label}</T>
    </Animated.View>
  );
}

export default function Recap() {
  const { week } = useLocalSearchParams<{ week?: string }>();
  const insets = useSafeAreaInsets();
  const source = useApp((s) => s);
  const today = todayKey();
  const opened: DayKey = week || recapToShow(today) || today;
  const [which, setWhich] = useState<Which>(weekOf(today).includes(opened) ? 'this' : 'last');
  const day = which === 'this' ? today : lastWeek(today);
  const recap = weekRecap(source, day);
  const thisWeek = which === 'this';
  const topic = recapTopicLine(recap);

  const choose = (next: Which) => {
    if (next === which) return;
    Haptics.selectionAsync();
    setWhich(next);
  };

  return (
    <Photo name="dusk" scrim="full" style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.xl }]}>
        <Animated.View entering={FadeInDown.duration(motion.slow)} style={styles.head}>
          <T variant="label" color={colors.white}>{weekLabel(recap)}</T>
          <T variant="largeTitle" color={colors.white} accessibilityRole="header">Your week with God</T>
        </Animated.View>

        <View style={styles.toggle} accessibilityRole="tablist">
          {WEEKS.map((option) => {
            const on = option.value === which;
            return (
              <Press
                key={option.value}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => choose(option.value)}
                style={[styles.toggleItem, on && styles.toggleOn]}>
                <T variant="sub" color={on ? colors.night : colors.white} style={styles.bold}>{option.label}</T>
              </Press>
            );
          })}
        </View>

        <Animated.View key={which} entering={FadeInDown.duration(motion.slow)} style={styles.card}>
          <T variant="title" color={colors.white}>{recapHeadline(recap, thisWeek)}</T>
          <View style={styles.days} accessibilityLabel={`Prayed on ${recap.daysPrayed} of 7 days`}>
            {recap.days.map((key, index) => (
              <View key={key} style={styles.dayWrap} accessible accessibilityLabel={`${DAY_NAMES[index]}: ${recap.prayed[index] ? 'prayed' : 'no prayer'}`}>
                <View style={[styles.day, recap.prayed[index] && styles.dayDone]}>
                  {recap.prayed[index] ? <T variant="caption" color={colors.night} style={styles.bold}>✓</T> : null}
                </View>
                <T variant="caption" color={colors.white}>{DAY_LETTERS[index]}</T>
              </View>
            ))}
          </View>
          {topic ? <T variant="callout" color={colors.white}>🕊️ {topic}</T> : null}
        </Animated.View>

        <View key={`stats-${which}`} style={styles.grid}>
          <Stat order={1} value={recap.minutes} label={`${plural(recap.minutes, 'minute', 'minutes')} in prayer`} />
          <Stat order={2} value={recap.sessions} label={`${plural(recap.sessions, 'session', 'sessions')} finished`} />
          <Stat order={3} value={recap.thanks} label={`${plural(recap.thanks, 'thank-you', 'thank-yous')} written`} />
          <Stat order={4} value={recap.answered} label={`${plural(recap.answered, 'prayer', 'prayers')} answered`} />
        </View>

        <T color={colors.white} center style={styles.note}>{recapNote(recap)}</T>

        <View style={styles.actions}>
          <Button label="Amen 🙏" variant="white" onPress={() => router.back()} />
          {recap.daysPrayed > 0 ? <Button label="Share my week" icon="share" variant="glass" onPress={() => Share.share({ message: shareText(recap, thisWeek) })} /> : null}
        </View>
      </ScrollView>
    </Photo>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  content: { paddingHorizontal: space.xl, gap: space.xl },
  head: { gap: space.xs },
  bold: { fontFamily: fonts.sansSemibold },
  toggle: { flexDirection: 'row', backgroundColor: colors.glass, borderRadius: radius.pill, padding: space.xs },
  toggleItem: { flex: 1, minHeight: size.touch - space.xs, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  toggleOn: { backgroundColor: colors.white },
  card: { backgroundColor: colors.glass, borderRadius: radius.lg, padding: space.xl, gap: space.lg },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  dayWrap: { alignItems: 'center', gap: space.xs },
  day: { width: size.day, height: size.day, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.glass, alignItems: 'center', justifyContent: 'center' },
  dayDone: { backgroundColor: colors.halo, borderColor: colors.halo },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  stat: { flexBasis: '45%', flexGrow: 1, backgroundColor: colors.glass, borderRadius: radius.md, padding: space.lg, gap: space.xxs },
  number: { fontFamily: fonts.heading, fontSize: BIG_NUMBER, lineHeight: BIG_NUMBER + space.sm },
  note: { paddingHorizontal: space.lg },
  actions: { gap: space.sm },
});
