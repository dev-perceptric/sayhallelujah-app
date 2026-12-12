import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { Chip, ChipRow, Screen } from '@/components/Controls';
import { HeaderText } from '@/components/HeaderText';
import { T } from '@/components/T';
import { todayKey } from '@/lib/dates';
import { actions, useApp } from '@/store/app';
import { colors, fonts, radius, size, space, type } from '@/theme';

const PROMPTS = ['A person', 'Something small', 'A prayer answered', 'Something I learned', 'Today\'s weather'];
const MAX_LENGTH = 280;

export default function Gratitude() {
  const existing = useApp((s) => s.gratitude.find((entry) => entry.day === todayKey())?.text ?? '');
  const [text, setText] = useState(existing);

  const save = () => {
    actions.saveGratitude(text.trim());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderText label="Cancel" onPress={() => router.back()} />,
          headerRight: () => <HeaderText label="Save" strong disabled={!text.trim()} onPress={save} />,
        }}
      />
      <Screen>
        <T variant="title">{"Today I'm thankful for…"}</T>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Write one thing"
          placeholderTextColor={colors.muted}
          multiline
          autoFocus
          maxLength={MAX_LENGTH}
          style={styles.input}
          accessibilityLabel="What you are thankful for"
        />
        <T variant="caption" color={colors.muted}>Need an idea?</T>
        <ChipRow>
          {PROMPTS.map((prompt) => (
            <Chip key={prompt} label={prompt} onPress={() => setText((value) => (value ? value : `${prompt}: `))} />
          ))}
        </ChipRow>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: size.verseCard - size.thumb,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: size.hairline,
    borderColor: colors.line,
    padding: space.lg,
    fontFamily: fonts.serifLight,
    fontSize: type.verse.fontSize,
    color: colors.ink,
    textAlignVertical: 'top',
  },
});
