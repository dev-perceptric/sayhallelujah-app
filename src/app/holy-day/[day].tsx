import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { passageText, usePassage } from '@/bible/queries';
import { Arch } from '@/components/Arch';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Controls';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { standalone } from '@/lib/blessings';
import { fromKey } from '@/lib/dates';
import { holyDayOn, whenLabel } from '@/lib/holyDays';
import { useToday } from '@/lib/useToday';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

/** What a holy day means, with a verse and a card to send. */
export default function HolyDayScreen() {
  const { day } = useLocalSearchParams<{ day: string }>();
  const today = useToday();
  const version = useApp((s) => s.version);
  const holyDay = holyDayOn(day);
  const { data } = usePassage(version, holyDay?.passage);
  if (!holyDay) return <Redirect href="/me" />;
  const { plan } = holyDay;
  const date = fromKey(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const when = whenLabel(day, today);

  return (
    <Screen contentStyle={styles.page}>
      <Arch photo={holyDay.photo} width={size.verseCard + size.touch} height={size.planHeader} style={styles.arch} />
      <View style={styles.head}>
        <T variant="label" color={colors.accentText} center>{date}{when.startsWith('In') || day === today ? ` · ${when}` : ''}</T>
        <T variant="largeTitle" center accessibilityRole="header">{holyDay.name}</T>
        <T variant="quote" center>{holyDay.about}</T>
      </View>
      <View style={styles.verse}>
        <T variant="verse" center>{standalone(passageText(data))}</T>
        <T variant="sub" color={colors.muted} center>{refLabel(holyDay.passage)} · {version}</T>
      </View>
      <Button label="Send a blessing card" icon="mail" variant="accent" onPress={() => router.push({ pathname: '/blessing', params: { day } })} />
      {plan ? <Button label={plan.label} variant="outline" onPress={() => router.push(`/plan/${plan.id}`)} /> : null}
      <T variant="caption" color={colors.muted} center>Dates follow the Western church calendar. Orthodox churches often keep Easter on another day.</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { gap: space.lg },
  arch: { alignSelf: 'center' },
  head: { gap: space.sm },
  verse: { gap: space.sm, padding: space.xl, borderRadius: radius.md, backgroundColor: colors.accentSoft },
});
