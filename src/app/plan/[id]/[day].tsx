import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { usePassage } from '@/bible/queries';
import { showToast } from '@/lib/toast';
import { Button } from '@/components/Button';
import { Confetti } from '@/components/Confetti';
import { Card, Screen } from '@/components/Controls';
import { Photo } from '@/components/Photo';
import { PianoButton } from '@/components/PianoButton';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { countDone, dayLabel, planById, planLength, progressKey } from '@/data/plans';
import { actions, useApp } from '@/store/app';
import { colors, fonts, radius, size, space, type } from '@/theme';

const NO_DAYS: number[] = [];

export default function PlanDayScreen() {
  const params = useLocalSearchParams<{ id: string; day: string }>();
  const plan = planById(params.id);
  const number = Number(params.day);
  const day = plan?.days[number - 1];
  const version = useApp((s) => s.version);
  const key = progressKey(params.id);
  const done = useApp((s) => s.planDays[key] ?? NO_DAYS);
  const [burst, setBurst] = useState(0);
  const { data: verses } = usePassage(version, day?.passage);
  if (!plan || !day) return <Redirect href="/library" />;

  const complete = done.includes(number);
  const label = dayLabel(plan, number);

  const finish = () => {
    actions.togglePlanDay(key, number);
    if (complete) return;
    // The journey ends on Easter, or whenever the last of the 40 days is read.
    const last = day.prayer && (number === plan.days.length || (!day.name && countDone(plan, done) + 1 === planLength(plan)));
    if (last) {
      setBurst((count) => count + 1);
      showToast('Hallelujah! What a journey.', { icon: 'check' });
      return;
    }
    showToast(`${label} done. Well done!`, { icon: 'check' });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: label }} />
      <Screen contentStyle={styles.page}>
        {day.photo ? (
          <Photo name={day.photo} scrim="bottom" radius={radius.lg} style={styles.photo}>
            <View style={styles.photoText}>
              <T variant="label" color={colors.white}>{day.section ?? plan.title}</T>
              <T variant="title" color={colors.white}>{day.title}</T>
            </View>
            <PianoButton />
          </Photo>
        ) : (
          <>
            <T variant="label" color={colors.muted}>{plan.title}</T>
            <T variant="title">{day.title}</T>
          </>
        )}
        <T variant="sub" color={colors.accentText}>{refLabel(day.passage)} · {version}</T>
        {verses ? (
          verses.map((verse) => (
            <T key={verse.verse} variant="scripture">
              <Text style={styles.num}>{`${verse.verse} `}</Text>
              {verse.text}
            </T>
          ))
        ) : (
          <ActivityIndicator color={colors.muted} style={styles.loading} />
        )}
        {day.prayer ? (
          <View style={styles.prayer}>
            <T variant="label" color={colors.accentText}>Pray</T>
            <T variant="scripture">{day.prayer}</T>
          </View>
        ) : null}
        <Card style={styles.prompt}>
          <T variant="label" color={colors.accentText}>{day.prayer ? 'One small thing' : 'Reflect'}</T>
          <T variant="quote">{day.prompt}</T>
        </Card>
        <Button label={complete ? 'Mark as not done' : 'Mark day complete'} variant={complete ? 'outline' : 'accent'} onPress={finish} />
      </Screen>
      {burst > 0 ? <Confetti fire={burst} /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.xl, gap: space.xl },
  loading: { marginVertical: space.xxl },
  photo: { minHeight: size.planHeader, padding: space.lg, flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  photoText: { flex: 1, gap: space.sm },
  /** No lineHeight here: iOS spaces a whole paragraph by its first character, which would squash the verse. */
  num: { fontFamily: fonts.sansSemibold, fontSize: type.caption.fontSize, color: colors.accentText },
  prayer: { gap: space.md, marginTop: space.md },
  prompt: { backgroundColor: colors.accentSoft, borderColor: colors.accentSoft, padding: space.xl, gap: space.md },
});
