import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';

import { SEARCH_LIMIT, useVerseSearch, type SearchHit } from '@/bible/queries';
import { Chip, ChipRow, Empty, Screen, Segmented } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { chapterLabel, refLabel, verseKey, type PassageRef } from '@/data/books';
import { markMatches, parseReference, SCOPE_BOOKS, SEARCH_IDEAS, SEARCH_SCOPES, searchWords, type SearchScope } from '@/lib/bibleSearch';
import { actions, useApp } from '@/store/app';
import { colors, fonts, radius, size, space, type } from '@/theme';

/** Waits for a short pause in typing before searching. */
const TYPING_PAUSE_MS = 250;

const useSettled = (value: string): string => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [value]);
  return settled;
};

const openVerse = (book: number, chapter: number, verse: number) =>
  router.push({ pathname: '/verse', params: { b: book, c: chapter, v: verse, read: 1 } });

const openReference = (ref: PassageRef) => {
  if (ref.from > 0) {
    openVerse(ref.book, ref.chapter, ref.from);
    return;
  }
  actions.setLastRead(ref.book, ref.chapter);
  router.back();
};

const referenceTitle = (ref: PassageRef): string => (ref.from > 0 ? refLabel(ref) : chapterLabel(ref.book, ref.chapter));

const countLabel = (total: number): string => {
  if (total > SEARCH_LIMIT) return `${total.toLocaleString()} verses. Showing the first ${SEARCH_LIMIT}; add a word to narrow it down.`;
  return total === 1 ? '1 verse' : `${total} verses`;
};

export default function BibleSearch() {
  const version = useApp((s) => s.version);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const settled = useSettled(query.trim());
  const reference = parseReference(settled);
  const words = reference ? [] : searchWords(settled);
  const { first, last } = SCOPE_BOOKS[scope];
  const { data: result, error } = useVerseSearch(version, words, first, last);
  const hits = result?.hits;
  const searching = words.length > 0 && !hits && !error;

  return (
    <>
      <Stack.Screen options={{ title: 'Search', headerLargeTitle: false }} />
      <Screen contentStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View style={styles.field}>
          <Icon name="search" color={colors.muted} size={size.icon} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Words or a verse, like John 3:16"
            placeholderTextColor={colors.muted}
            autoFocus
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            clearButtonMode="while-editing"
            accessibilityLabel="Search the Bible"
            style={styles.input}
          />
        </View>

        <Segmented options={SEARCH_SCOPES} value={scope} onChange={setScope} />

        {settled === '' ? (
          <View style={styles.section}>
            <T variant="label" color={colors.muted}>Try</T>
            <ChipRow>
              {SEARCH_IDEAS.map((idea) => (
                <Chip key={idea} label={idea} onPress={() => setQuery(idea)} />
              ))}
            </ChipRow>
          </View>
        ) : null}

        {reference ? (
          <Press accessibilityRole="button" accessibilityLabel={`Go to ${referenceTitle(reference)}`} onPress={() => openReference(reference)} style={styles.goRow}>
            <Icon name="book" color={colors.accentText} />
            <T variant="headline" style={styles.flex}>Go to {referenceTitle(reference)}</T>
            <Icon name="chevronRight" color={colors.muted} size={size.iconSmall} />
          </Press>
        ) : null}

        {searching ? <ActivityIndicator color={colors.muted} style={styles.loading} /> : null}
        {error ? <Empty title="Search didn't work" body="Something went wrong reading the Bible on this phone. Try again." /> : null}
        {hits && words.length > 0 && hits.length === 0 ? <Empty title="No verses found" body="Try fewer words or another spelling." /> : null}

        {hits && hits.length > 0 ? (
          <View style={styles.section}>
            <T variant="sub" color={colors.muted}>{countLabel(result?.total ?? hits.length)}</T>
            <View style={styles.results}>
              {hits.map((hit, index, shown) => (
                <Result key={verseKey(hit.book, hit.chapter, hit.verse)} hit={hit} words={words} last={index === shown.length - 1} />
              ))}
            </View>
          </View>
        ) : null}
      </Screen>
    </>
  );
}

function Result({ hit, words, last }: { hit: SearchHit; words: readonly string[]; last: boolean }) {
  const label = refLabel({ book: hit.book, chapter: hit.chapter, from: hit.verse });
  return (
    <Press accessibilityRole="button" accessibilityLabel={`${label}. ${hit.text}`} onPress={() => openVerse(hit.book, hit.chapter, hit.verse)} style={styles.result}>
      <T variant="label" color={colors.accentText}>{label}</T>
      <Text style={styles.verse}>
        {markMatches(hit.text, words).map((part, index) => (
          <Text key={index} style={part.match ? styles.match : undefined}>{part.text}</Text>
        ))}
      </Text>
      {last ? null : <View style={styles.line} />}
    </Press>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.xl, gap: space.lg },
  flex: { flex: 1 },
  field: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: size.button, paddingHorizontal: space.md, borderRadius: radius.sm, backgroundColor: colors.fieldBg },
  input: { flex: 1, minHeight: size.button, fontFamily: fonts.sans, fontSize: type.body.fontSize, color: colors.ink, outlineWidth: 0 },
  section: { gap: space.md },
  goRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: size.button, paddingHorizontal: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  loading: { marginTop: space.xl },
  results: { backgroundColor: colors.card, borderRadius: radius.md, overflow: 'hidden' },
  result: { gap: space.xs, paddingHorizontal: space.lg, paddingVertical: space.md },
  verse: { ...type.callout, color: colors.ink },
  match: { fontFamily: fonts.sansSemibold, backgroundColor: colors.hlYellow },
  line: { position: 'absolute', left: space.lg, right: 0, bottom: 0, height: size.hairline, backgroundColor: colors.line },
});
