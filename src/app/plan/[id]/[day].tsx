import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { usePassage } from '@/bible/queries';
import { showToast } from '@/lib/toast';
import { Button } from '@/components/Button';
import { Card, Screen } from '@/components/Controls';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { planById } from '@/data/plans';
import { actions, useApp } from '@/store/app';
import { colors, fonts, space, type } from '@/theme';

export default function PlanDayScreen() {
  const params = useLocalSearchParams<{ id: string; day: string }>();
  const plan = planById(params.id);
  const number = Number(params.day);
  const day = plan?.days[number - 1];
  const version = useApp((s) => s.version);
  const complete = useApp((s) => (s.planDays[params.id] ?? []).includes(number));
  const { data: verses } = usePassage(version, day?.passage);
  if (!plan || !day) return <Redirect href="/library" />;

  const finish = () => {
    actions.togglePlanDay(plan.id, number);
    if (complete) return;
    showToast(`Day ${number} done. Well done!`, { icon: 'check' });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: `Day ${number}` }} />
      <Screen>
        <T variant="label" color={colors.muted}>{plan.title}</T>
        <T variant="title">{day.title}</T>
        <T variant="sub" color={colors.sageText}>{refLabel(day.passage)} · {version}</T>
        {verses ? (
          verses.map((verse) => (
            <T key={verse.verse} variant="reading">
              <Text style={styles.num}>{`${verse.verse} `}</Text>
              {verse.text}
            </T>
          ))
        ) : (
          <ActivityIndicator color={colors.muted} style={styles.loading} />
        )}
        <Card style={styles.prompt}>
          <T variant="label" color={colors.sageText}>Reflect</T>
          <T variant="quote">{day.prompt}</T>
        </Card>
        <Button label={complete ? 'Mark as not done' : 'Mark day complete'} variant={complete ? 'outline' : 'sage'} onPress={finish} />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  loading: { marginVertical: space.xxl },
  /** No lineHeight here: iOS spaces a whole paragraph by its first character, which would squash the verse. */
  num: { fontFamily: fonts.sansSemibold, fontSize: type.caption.fontSize, color: colors.sageText },
  prompt: { backgroundColor: colors.sageSoft, borderColor: colors.sageSoft, gap: space.xs },
});
