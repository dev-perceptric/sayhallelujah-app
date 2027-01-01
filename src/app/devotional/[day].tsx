import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Card, Screen } from '@/components/Controls';
import { Photo } from '@/components/Photo';
import { T } from '@/components/T';
import { refLabel, verseKey } from '@/data/books';
import { monthName, fromKey, todayKey } from '@/lib/dates';
import { devotionalFor, devotionalPassage, devotionalPhoto, monthDay } from '@/lib/devotional';
import { showToast } from '@/lib/toast';
import { useHasPlus } from '@/services/purchases';
import { shareText } from '@/services/shareText';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

/** One day's reading. Today's is free, and earlier days come with Plus. */
export default function DevotionalScreen() {
  const { day } = useLocalSearchParams<{ day: string }>();
  const subscribed = useHasPlus();
  const version = useApp((s) => s.version);
  const reading = devotionalFor(monthDay(day));
  const passage = reading ? devotionalPassage(reading) : undefined;
  const key = passage ? verseKey(passage.book, passage.chapter, passage.from) : '';
  const saved = useApp((s) => s.bookmarks.includes(key));
  const { data: verses } = usePassage(version, passage);
  if (!reading || !passage) return <Redirect href="/today" />;
  if (day !== todayKey() && !subscribed) return <Redirect href="/paywall" />;

  const verse = verses ? passageText(verses) : null;

  const share = () =>
    shareText(`${reading.title}\n\n${verse ? `"${verse}" ${refLabel(passage)} ${version}\n\n` : ''}${reading.text.join('\n\n')}\n\nFrom the SayHallelujah app. sayhallelujah.app`);

  const save = () => {
    actions.toggleBookmark(key);
    showToast(saved ? 'Verse removed' : 'Verse saved', { icon: 'bookmark' });
  };

  return (
    <>
      <Stack.Screen options={{ title: `${monthName(day)} ${fromKey(day).getDate()}` }} />
      <Screen>
        <Photo name={devotionalPhoto(day)} scrim="bottom" radius={radius.lg} style={styles.photo}>
          <T variant="label" color={colors.white}>{day === todayKey() ? "Today's devotional" : "Daily devotional"}</T>
          <T variant="title" color={colors.white}>{reading.title}</T>
        </Photo>
        <Card style={styles.verse}>
          {verse ? <T variant="quote">{verse}</T> : <ActivityIndicator color={colors.muted} />}
          <T variant="sub" color={colors.accentText}>{refLabel(passage)} · {version}</T>
        </Card>
        {reading.text.map((paragraph) => <T key={paragraph} variant="reading">{paragraph}</T>)}
        <View style={styles.ask}>
          <T variant="label" color={colors.accentText}>Think about it</T>
          <T variant="quote">{reading.ask}</T>
        </View>
        <View style={styles.actions}>
          <Button label="Share" icon="share" variant="accent" onPress={share} style={styles.flex} />
          <Button label={saved ? 'Verse saved' : 'Save verse'} icon={saved ? 'check' : 'bookmark'} variant="outline" onPress={save} style={styles.flex} />
        </View>
        <Button label="Earlier days" variant="ghost" onPress={() => router.push('/devotional')} />
        <T variant="caption" color={colors.muted} center>{"Adapted from C. H. Spurgeon's Morning by Morning (1865)."}</T>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  photo: { minHeight: size.verseCard, padding: space.lg, justifyContent: 'flex-end', gap: space.xxs },
  verse: { backgroundColor: colors.accentSoft, borderColor: colors.accentSoft, gap: space.sm },
  ask: { gap: space.xs, marginTop: space.md },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  flex: { flex: 1 },
});
