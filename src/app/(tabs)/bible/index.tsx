import { router, Stack } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useChapter, useChapterCount, VERSION_NAMES } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Empty, Screen } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { BOOK_NAMES, chapterLabel, verseKey } from '@/data/books';
import { actions, useApp, type BibleVersion } from '@/store/app';
import { colors, fonts, highlightColors, radius, size, space, type } from '@/theme';

const OTHER_VERSION: Record<BibleVersion, BibleVersion> = { KJV: 'WEB', WEB: 'KJV' };

export default function Bible() {
  const { book, chapter } = useApp((s) => s.lastRead);
  const version = useApp((s) => s.version);
  const highlights = useApp((s) => s.highlights);
  const notes = useApp((s) => s.notes);
  const bookmarks = useApp((s) => s.bookmarks);
  const { data: verses, error } = useChapter(version, book, chapter);
  const chapters = useChapterCount(book);
  const prevBookChapters = useChapterCount(book - 1);

  const go = (offset: number) => {
    const next = chapter + offset;
    if (next >= 1 && next <= (chapters ?? next)) {
      actions.setLastRead(book, next);
      return;
    }
    const nextBook = book + offset;
    if (nextBook < 1 || nextBook > BOOK_NAMES.length) return;
    actions.setLastRead(nextBook, offset > 0 ? 1 : (prevBookChapters ?? 1));
  };

  const hasPrev = book > 1 || chapter > 1;
  const hasNext = book < BOOK_NAMES.length || chapter < (chapters ?? chapter);

  return (
    <>
      <Stack.Screen
        options={{
          title: chapterLabel(book, chapter),
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Choose a book" onPress={() => router.push('/bible/books')} style={styles.headerBtn}>
              <Icon name="book" />
            </Pressable>
          ),
          headerRight: () => (
            <View style={styles.headerRight}>
              <Pressable accessibilityRole="button" accessibilityLabel="Search the Bible" onPress={() => router.push('/bible/search')} style={styles.headerBtn}>
                <Icon name="search" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${VERSION_NAMES[version]}. Switch to ${VERSION_NAMES[OTHER_VERSION[version]]}`}
                onPress={() => actions.setVersion(OTHER_VERSION[version])}
                style={styles.versionBtn}>
                <T variant="caption" style={styles.semibold}>{version}</T>
              </Pressable>
            </View>
          ),
        }}
      />
      <Screen contentStyle={styles.content}>
        {error ? <Empty title="Couldn't open this chapter" body="Something went wrong reading the Bible on this phone. Try another chapter." /> : null}
        {!verses && !error ? <ActivityIndicator color={colors.muted} style={styles.loading} /> : null}
        {verses ? (
          <Text style={styles.reading} accessibilityHint="Tap a verse to highlight, note or share it">
            {verses.map((verse) => {
              const key = verseKey(book, chapter, verse.verse);
              const color = highlights[key];
              const marked = Boolean(notes[key]) || bookmarks.includes(key);
              return (
                <Text
                  key={key}
                  onPress={() => router.push({ pathname: '/verse', params: { b: book, c: chapter, v: verse.verse } })}
                  style={color ? { backgroundColor: highlightColors[color] } : undefined}>
                  <Text style={styles.num}>{` ${verse.verse}${marked ? '•' : ''} `}</Text>
                  {verse.text}
                </Text>
              );
            })}
          </Text>
        ) : null}
        <View style={styles.nav}>
          <Button label="Previous" variant="card" icon="chevronLeft" disabled={!hasPrev} onPress={() => go(-1)} style={styles.flex} />
          <Button label="Next" variant="ink" icon="chevronRight" trailing disabled={!hasNext} onPress={() => go(1)} style={styles.flex} />
        </View>
        <T variant="caption" color={colors.muted} center>{VERSION_NAMES[version]} · public domain</T>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.xl },
  semibold: { fontFamily: fonts.sansSemibold },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  versionBtn: { minWidth: size.touch, minHeight: size.chip - space.xs, paddingHorizontal: space.md, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.fieldBg },
  loading: { marginTop: space.huge },
  reading: { ...type.reading, color: colors.ink },
  num: { fontFamily: fonts.sansSemibold, fontSize: type.caption.fontSize, color: colors.sageText },
  nav: { flexDirection: 'row', gap: space.md, marginTop: space.xl },
});
