import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Card, Progress, Screen, SectionHeader } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { StreakPill, WeekRow } from '@/components/Streak';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { featuredPlan } from '@/data/plans';
import { prayerForDay } from '@/data/prayers';
import { verseForDay } from '@/data/verses';
import { todayKey } from '@/lib/dates';
import { useStreak } from '@/lib/streak';
import { actions, useApp } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

export default function Today() {
  const today = todayKey();
  const topics = useApp((s) => s.topics);
  const version = useApp((s) => s.version);
  const gratitude = useApp((s) => s.gratitude);
  const planDays = useApp((s) => s.planDays);
  const streak = useStreak();

  const verse = verseForDay(today, topics);
  const { data: verseLines } = usePassage(version, verse);
  const prayer = prayerForDay(today, topics);
  const thanks = gratitude.find((entry) => entry.day === today);
  const { plan, dayNumber } = featuredPlan();
  const planDone = planDays[plan.id]?.length ?? 0;

  const sayHallelujah = () => {
    if (streak.doneToday) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    actions.sayHallelujah();
    router.push('/celebrate');
  };

  return (
    <>
      <Stack.Screen options={{ headerRight: () => <StreakPill streak={streak.current} onPress={() => router.push('/me')} /> }} />
      <Screen>
        <WeekRow streak={streak} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Verse of the day, ${refLabel(verse)}. Opens sharing.`}
          onPress={() => router.push({ pathname: '/share', params: { book: verse.book, chapter: verse.chapter, from: verse.from, to: verse.to ?? verse.from } })}>
          <Photo name="ocean" scrim="full" radius={radius.lg} style={styles.verse}>
            <T variant="label" color={colors.white}>Verse of the day</T>
            <T variant="verse" color={colors.white}>{verseLines ? passageText(verseLines) : ' '}</T>
            <T variant="caption" color={colors.white}>{refLabel(verse)} · {version}</T>
          </Photo>
        </Pressable>

        <Card onPress={() => router.push(`/player/${prayer.id}`)} label={`Play ${prayer.title}, ${prayer.minutes} minutes`} style={styles.audio}>
          <Photo name={prayer.photo} radius={radius.sm} style={styles.thumb} />
          <View style={styles.flex}>
            <T variant="headline">{prayer.title}</T>
            <T variant="sub" color={colors.muted}>{prayer.minutes} min · guided prayer</T>
          </View>
          <View style={styles.play}><Icon name="play" color={colors.white} size={size.iconSmall} /></View>
        </Card>

        <Card onPress={() => router.push('/gratitude')} label="Write what you are thankful for today">
          <T variant="label" color={colors.muted}>{"Today I'm thankful for"}</T>
          <T variant="quote" color={thanks ? colors.ink : colors.muted} style={styles.thanks}>
            {thanks ? thanks.text : 'Tap to write one thing…'}
          </T>
        </Card>

        <Button
          label={streak.doneToday ? 'Hallelujah! Done for today' : 'Say Hallelujah'}
          variant={streak.doneToday ? 'ink' : 'sage'}
          onPress={sayHallelujah}
          accessibilityHint="Marks today as done and keeps your streak going"
        />

        <SectionHeader title="Keep growing" />
        <Pressable accessibilityRole="button" onPress={() => router.push(`/plan/${plan.id}`)}>
          <Photo name={plan.photo} scrim="left" radius={radius.md} style={styles.banner}>
            <View style={styles.flex}>
              <T variant="label" color={colors.white}>
                {dayNumber ? `${plan.label} · Day ${dayNumber} of ${plan.days.length}` : `${plan.label} · ${planDone} of ${plan.days.length} done`}
              </T>
              <T variant="title" color={colors.white}>{plan.title}</T>
            </View>
            <View style={styles.bannerPill}><T variant="caption" style={styles.bold}>Open</T></View>
          </Photo>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/player/evening')}>
          <Photo name="dusk" scrim="left" radius={radius.md} style={styles.banner}>
            <View style={styles.flex}>
              <T variant="label" color={colors.white}>Tonight · 3 min</T>
              <T variant="title" color={colors.white}>Evening reflection</T>
            </View>
            <Icon name="moon" color={colors.white} />
          </Photo>
        </Pressable>
        <Progress value={streak.doneToday ? 1 : 0} />
        <T variant="caption" color={colors.muted} center>{streak.doneToday ? 'You showed up today. See you tomorrow.' : 'Finish with Say Hallelujah to keep your streak.'}</T>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  verse: { minHeight: size.verseCard, padding: space.xl, justifyContent: 'flex-end', gap: space.sm, marginTop: space.sm },
  audio: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  thumb: { width: size.thumb, height: size.thumb },
  play: { width: size.play, height: size.play, borderRadius: radius.pill, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  thanks: { marginTop: space.xs },
  banner: { minHeight: size.banner, padding: space.lg, flexDirection: 'row', alignItems: 'center', gap: space.md },
  bannerPill: { backgroundColor: colors.white, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
  bold: { fontFamily: fonts.sansSemibold },
});
