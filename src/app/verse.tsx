import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Share, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { HeaderText } from '@/components/HeaderText';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { chapterLabel, refLabel, verseKey, type PassageRef } from '@/data/books';
import { showToast } from '@/lib/toast';
import { useGuideOpen } from '@/lib/useGuide';
import { actions, useApp, type Highlight } from '@/store/app';
import { colors, fonts, highlightColors, radius, size, space, type } from '@/theme';

const SWATCHES: Highlight[] = ['yellow', 'green', 'pink'];

export default function VerseSheet() {
  const params = useLocalSearchParams<{ b: string; c: string; v: string; read?: string }>();
  const ref: PassageRef = { book: Number(params.b), chapter: Number(params.c), from: Number(params.v) };
  const key = verseKey(ref.book, ref.chapter, ref.from);
  const insets = useSafeAreaInsets();
  const version = useApp((s) => s.version);
  const highlight = useApp((s) => s.highlights[key]);
  const savedNote = useApp((s) => s.notes[key]?.text ?? '');
  const bookmarked = useApp((s) => s.bookmarks.includes(key));
  const { data } = usePassage(version, ref);
  const guideOpen = useGuideOpen();
  const [note, setNote] = useState(savedNote);
  const text = passageText(data);
  const label = `${refLabel(ref)} ${version}`;

  const done = () => {
    if (note.trim() !== savedNote) {
      actions.setNote(key, note);
      showToast(note.trim() ? 'Note saved' : 'Note removed', { icon: 'pencil' });
    }
    router.back();
  };

  const toggleBookmark = () => {
    actions.toggleBookmark(key);
    showToast(bookmarked ? 'Bookmark removed' : `${refLabel(ref)} bookmarked`, { icon: 'bookmark' });
  };

  return (
    <>
      <Stack.Screen options={{ title: refLabel(ref), headerRight: () => <HeaderText label="Done" strong onPress={done} /> }} />
      <View style={[styles.root, { paddingBottom: insets.bottom + space.lg }]}>
        <T variant="verse">{text}</T>

        <View style={styles.swatches}>
          {SWATCHES.map((color) => (
            <Press
              key={color}
              accessibilityRole="button"
              accessibilityLabel={`Highlight ${color}`}
              accessibilityState={{ selected: highlight === color }}
              onPress={() => actions.setHighlight(key, highlight === color ? null : color)}
              style={[styles.swatch, { backgroundColor: highlightColors[color] }, highlight === color && styles.swatchOn]}>
              {highlight === color ? <Icon name="check" size={size.iconSmall} /> : null}
            </Press>
          ))}
          <Press
            accessibilityRole="button"
            accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark'}
            accessibilityState={{ selected: bookmarked }}
            onPress={toggleBookmark}
            style={[styles.swatch, styles.bookmark, bookmarked && styles.bookmarkOn]}>
            <Icon name="bookmark" size={size.iconSmall} color={bookmarked ? colors.onInk : colors.ink} weight={bookmarked ? 'semibold' : 'regular'} />
          </Press>
        </View>

        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Add a note"
          placeholderTextColor={colors.muted}
          multiline
          style={styles.note}
          accessibilityLabel="Note on this verse"
        />

        {params.read ? (
          <Button
            label={`Read ${chapterLabel(ref.book, ref.chapter)}`}
            variant="card"
            icon="book"
            onPress={() => {
              actions.setLastRead(ref.book, ref.chapter);
              router.dismissTo('/bible');
            }}
          />
        ) : null}

        {guideOpen ? (
          <Button label="Ask about this verse" variant="card" icon="chat" onPress={() => router.replace({ pathname: '/ask', params: { q: `What does ${refLabel(ref)} mean?` } })} />
        ) : null}

        <View style={styles.actions}>
          <Button label="Share text" variant="outline" icon="share" onPress={() => Share.share({ message: `"${text}" ${label}` })} style={styles.flex} />
          <Button
            label="Make image"
            variant="ink"
            onPress={() => router.replace({ pathname: '/share', params: { book: ref.book, chapter: ref.chapter, from: ref.from, to: ref.from } })}
            style={styles.flex}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { padding: space.xl, gap: space.lg, backgroundColor: colors.cream },
  flex: { flex: 1 },
  swatches: { flexDirection: 'row', gap: space.md },
  swatch: { width: size.touch, height: size.touch, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', borderWidth: size.border, borderColor: 'transparent' },
  swatchOn: { borderColor: colors.ink },
  bookmark: { backgroundColor: colors.card, marginLeft: 'auto' },
  bookmarkOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  note: { minHeight: size.thumb, backgroundColor: colors.card, borderRadius: radius.sm, borderWidth: size.hairline, borderColor: colors.line, padding: space.md, fontFamily: fonts.sans, fontSize: type.body.fontSize, color: colors.ink },
  actions: { flexDirection: 'row', gap: space.md },
});
