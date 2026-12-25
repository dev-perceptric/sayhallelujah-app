import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useChapter, useChapterCount, VERSION_NAMES } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Empty, Screen } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { BOOK_NAMES, chapterLabel, verseKey } from '@/data/books';
import { useReadAloud } from '@/lib/useReadAloud';
import { actions, useApp, type BibleVersion, type Highlight } from '@/store/app';
import { alpha, colors, fonts, highlightColors, radius, size, space, type } from '@/theme';

const OTHER_VERSION: Record<BibleVersion, BibleVersion> = { KJV: 'WEB', WEB: 'KJV' };
const VERSE_TIP = 'bible-verse-tap';

/** Read-aloud speeds, as the speech engine's rate, with their labels. */
const SLOW_RATE = 0.85;
const NORMAL_RATE = 1;
const FAST_RATE = 1.15;
const READ_SPEEDS = [
  { rate: SLOW_RATE, label: 'Slow' },
  { rate: NORMAL_RATE, label: 'Normal' },
  { rate: FAST_RATE, label: 'Fast' },
] as const;
const speedIndex = (rate: number): number => Math.max(0, READ_SPEEDS.findIndex((speed) => speed.rate === rate));
const rateLabel = (rate: number): string => READ_SPEEDS[speedIndex(rate)]?.label ?? 'Normal';
const nextRate = (rate: number): number => READ_SPEEDS[(speedIndex(rate) + 1) % READ_SPEEDS.length]?.rate ?? NORMAL_RATE;
/** Room under the last verse so the listening bar never covers it. */
const BAR_ROOM = size.touch + space.xxl;

/** iOS draws screens under its tab bar, which is this tall above the home indicator. */
const IOS_TAB_BAR = 49;

/** How far above the verse being read the page stops when it scrolls along. */
const SCROLL_LEAD = 140;

/** The verse being read or pressed gets a soft tint; a highlighted verse keeps its color. */
const verseTint = (active: boolean, highlight: Highlight | undefined) => {
  if (active) return { backgroundColor: colors.sageSoft };
  return highlight ? { backgroundColor: highlightColors[highlight] } : undefined;
};

export default function Bible() {
  const { book, chapter } = useApp((s) => s.lastRead);
  const version = useApp((s) => s.version);
  const highlights = useApp((s) => s.highlights);
  const notes = useApp((s) => s.notes);
  const bookmarks = useApp((s) => s.bookmarks);
  const { data: verses, error } = useChapter(version, book, chapter);
  const chapters = useChapterCount(book);
  const prevBookChapters = useChapterCount(book - 1);
  const tipSeen = useApp((s) => s.tipsSeen.includes(VERSE_TIP));
  const [pressed, setPressed] = useState<number | null>(null);
  const readRate = useApp((s) => s.readRate);
  const insets = useSafeAreaInsets();
  const barBottom = Platform.OS === 'ios' ? insets.bottom + IOS_TAB_BAR + space.sm : space.md;
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [reading, setReading] = useState({ y: 0, height: 0 });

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


  const hasNext = book < BOOK_NAMES.length || chapter < (chapters ?? chapter);
  const reader = useReadAloud(`${version}:${book}:${chapter}`, verses, hasNext ? () => go(1) : undefined);
  const listening = reader.active;
  const readingVerse = listening ? verses?.[reader.index]?.verse : undefined;

  // The page follows along, guessing the verse's place from how much text comes before it.
  useEffect(() => {
    if (!reader.playing || !verses || reading.height === 0) return;
    const before = verses.slice(0, reader.index).reduce((sum, verse) => sum + verse.text.length, 0);
    const total = verses.reduce((sum, verse) => sum + verse.text.length, 0) || 1;
    scroller.current?.scrollTo({ y: Math.max(0, reading.y + (before / total) * reading.height - SCROLL_LEAD), animated: true });
  }, [reader.index, reader.playing, verses, reading]);

  const hasPrev = book > 1 || chapter > 1;

  return (
    <>
      <Stack.Screen
        options={{
          title: chapterLabel(book, chapter),
          headerTitle: () => (
            <Press
              accessibilityRole="button"
              accessibilityLabel={`${chapterLabel(book, chapter)}. Choose a book and chapter`}
              onPress={() => router.push('/bible/books')}
              style={styles.titleBtn}>
              <T variant="headline">{chapterLabel(book, chapter)}</T>
              <Icon name="chevronDown" size={size.iconSmall} color={colors.muted} weight="semibold" />
            </Press>
          ),
          headerRight: () => (
            <View style={styles.headerRight}>
              <Press accessibilityRole="button" accessibilityLabel="Search the Bible" onPress={() => router.push('/bible/search')} style={styles.headerBtn}>
                <Icon name="search" />
              </Press>
              <Press
                accessibilityRole="button"
                accessibilityLabel={`${VERSION_NAMES[version]}. Switch to ${VERSION_NAMES[OTHER_VERSION[version]]}`}
                onPress={() => actions.setVersion(OTHER_VERSION[version])}
                style={styles.versionBtn}>
                <T variant="caption" style={styles.semibold}>{version}</T>
              </Press>
            </View>
          ),
        }}
      />
      <Screen ref={scroller} contentStyle={[styles.content, listening && styles.contentListening]}>
        {tipSeen ? null : (
          <View style={styles.tip}>
            <Icon name="sparkle" size={size.iconSmall} color={colors.sageText} />
            <T variant="sub" style={styles.flex}>Tap any verse to highlight it, add a note or share it.</T>
            <Press accessibilityRole="button" accessibilityLabel="Close tip" hitSlop={space.md} onPress={() => actions.seeTip(VERSE_TIP)}>
              <Icon name="close" size={size.iconSmall} color={colors.muted} />
            </Press>
          </View>
        )}
        {verses && !listening ? (
          <View style={styles.pills}>
            <Press accessibilityRole="button" accessibilityLabel={`Listen to ${chapterLabel(book, chapter)}`} onPress={() => reader.play(0)} style={styles.listen}>
              <View style={styles.listenIcon}>
                <Icon name="play" size={size.iconSmall} color={colors.onInk} />
              </View>
              <T variant="sub" style={styles.semibold}>Listen</T>
            </Press>
            <Press accessibilityRole="button" accessibilityLabel="Ask the Bible a question" onPress={() => router.push('/chat')} style={styles.listen}>
              <View style={styles.listenIcon}>
                <Icon name="chat" size={size.iconSmall} color={colors.onInk} />
              </View>
              <T variant="sub" style={styles.semibold}>Ask</T>
            </Press>
          </View>
        ) : null}
        {error ? <Empty title="Couldn't open this chapter" body="Something went wrong reading the Bible on this phone. Try another chapter." /> : null}
        {!verses && !error ? <ActivityIndicator color={colors.muted} style={styles.loading} /> : null}
        {verses ? (
          <Text
            style={styles.reading}
            accessibilityHint={listening ? 'Tap a verse to read aloud from there' : 'Tap a verse to highlight, note or share it'}
            onLayout={(event) => setReading({ y: event.nativeEvent.layout.y, height: event.nativeEvent.layout.height })}>
            {verses.map((verse, index) => {
              const key = verseKey(book, chapter, verse.verse);
              const color = highlights[key];
              const marked = Boolean(notes[key]) || bookmarks.includes(key);
              return (
                <Text
                  key={key}
                  onPressIn={() => setPressed(verse.verse)}
                  onPressOut={() => setPressed(null)}
                  onPress={() => {
                    if (listening) {
                      reader.play(index);
                      return;
                    }
                    actions.seeTip(VERSE_TIP);
                    router.push({ pathname: '/verse', params: { b: book, c: chapter, v: verse.verse } });
                  }}
                  style={verseTint(pressed === verse.verse || readingVerse === verse.verse, color)}>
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

      {listening && verses ? (
        <View style={[styles.bar, { bottom: barBottom }]}>
          <Press haptic accessibilityRole="button" accessibilityLabel={reader.playing ? 'Pause' : 'Keep listening'} onPress={() => (reader.playing ? reader.pause() : reader.play())} style={styles.barPlay}>
            <Icon name={reader.playing ? 'pause' : 'play'} color={colors.onInk} />
          </Press>
          <View style={styles.flex}>
            <T variant="sub" style={styles.semibold} numberOfLines={1}>{chapterLabel(book, chapter)}</T>
            <T variant="caption" color={colors.muted}>Verse {verses[reader.index]?.verse ?? 1} of {verses.length}</T>
          </View>
          <Press accessibilityRole="button" accessibilityLabel={`Speed ${rateLabel(readRate)}. Change speed`} onPress={() => actions.setReadRate(nextRate(readRate))} style={styles.barChip}>
            <T variant="caption" style={styles.semibold}>{rateLabel(readRate)}</T>
          </Press>
          <Press accessibilityRole="button" accessibilityLabel="Stop listening" hitSlop={space.sm} onPress={reader.stop} style={styles.barClose}>
            <Icon name="close" size={size.iconSmall} color={colors.muted} />
          </Press>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.xl },
  semibold: { fontFamily: fonts.sansSemibold },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  titleBtn: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: size.touch, paddingHorizontal: space.md, borderRadius: radius.pill },
  tip: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, marginBottom: space.lg, borderRadius: radius.sm, backgroundColor: colors.sageSoft },
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  versionBtn: { minWidth: size.touch, minHeight: size.chip - space.xs, paddingHorizontal: space.md, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.fieldBg },
  loading: { marginTop: space.huge },
  reading: { ...type.reading, color: colors.ink },
  num: { fontFamily: fonts.sansSemibold, fontSize: type.caption.fontSize, color: colors.sageText },
  nav: { flexDirection: 'row', gap: space.md, marginTop: space.xl },
  contentListening: { paddingBottom: BAR_ROOM },
  pills: { flexDirection: 'row', gap: space.sm, marginBottom: space.lg },
  listen: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: size.chip, paddingLeft: space.xs, paddingRight: space.lg, borderRadius: radius.pill, backgroundColor: colors.card },
  listenIcon: { width: size.chip - space.sm, height: size.chip - space.sm, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink },
  bar: {
    position: 'absolute',
    left: space.md,
    right: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.sm,
    paddingRight: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    shadowColor: colors.night,
    shadowOpacity: alpha.shadow,
    shadowRadius: space.lg,
    shadowOffset: { width: 0, height: space.xs },
  },
  barPlay: { width: size.touch, height: size.touch, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink },
  barChip: { minHeight: size.chip - space.xs, paddingHorizontal: space.md, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: colors.fieldBg },
  barClose: { width: size.touch - space.md, height: size.touch - space.md, alignItems: 'center', justifyContent: 'center' },
});
