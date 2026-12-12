import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useChapterCount } from '@/bible/queries';
import { Group, Row, Screen } from '@/components/Controls';
import { T } from '@/components/T';
import { bookName, testaments } from '@/data/books';
import { actions, useApp } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

function Chapters({ book }: { book: number }) {
  const count = useChapterCount(book);
  const current = useApp((s) => s.lastRead);
  const numbers = Array.from({ length: count ?? 0 }, (_, index) => index + 1);
  const open = (chapter: number) => {
    actions.setLastRead(book, chapter);
    router.back();
  };
  return (
    <View style={styles.grid}>
      {numbers.map((chapter) => {
        const on = current.book === book && current.chapter === chapter;
        return (
          <Pressable
            key={chapter}
            accessibilityRole="button"
            accessibilityLabel={`Chapter ${chapter}`}
            onPress={() => open(chapter)}
            style={[styles.cell, on && styles.cellOn]}>
            <T variant="callout" color={on ? colors.white : colors.ink} style={styles.semibold}>{chapter}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Books() {
  const [book, setBook] = useState<number | null>(null);
  return (
    <>
      <Stack.Screen
        options={{
          title: book ? bookName(book) : 'Books',
          headerLeft: () =>
            book ? (
              <Pressable accessibilityRole="button" onPress={() => setBook(null)} style={styles.headerBtn}>
                <T color={colors.sageText}>Books</T>
              </Pressable>
            ) : null,
          headerRight: () => (
            <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.headerBtn}>
              <T color={colors.sageText} style={styles.semibold}>Done</T>
            </Pressable>
          ),
        }}
      />
      <Screen>
        {book ? (
          <Chapters book={book} />
        ) : (
          testaments.map((testament) => (
            <Group key={testament.title} title={testament.title}>
              {testament.books.map((item, index) => (
                <Row key={item.book} title={item.name} onPress={() => setBook(item.book)} last={index === testament.books.length - 1} />
              ))}
            </Group>
          ))
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  semibold: { fontFamily: fonts.sansSemibold },
  headerBtn: { minWidth: size.touch, height: size.touch, justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  cell: { width: size.touch + space.sm, height: size.touch + space.sm, borderRadius: radius.sm, backgroundColor: colors.white, borderWidth: size.hairline, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  cellOn: { backgroundColor: colors.ink, borderColor: colors.ink },
});
