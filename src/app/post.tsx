import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, TextInput } from 'react-native';

import { Chip, ChipRow, Group, Screen, ToggleRow } from '@/components/Controls';
import { HeaderText } from '@/components/HeaderText';
import { T } from '@/components/T';
import { containsBlockedWord, WALL_TOPICS } from '@/data/wall';
import { actions, type WallTopic } from '@/store/app';
import { colors, fonts, radius, size, space, type } from '@/theme';

const MAX_LENGTH = 400;

export default function Post() {
  const [text, setText] = useState('');
  const [topic, setTopic] = useState<WallTopic>('Other');
  const [anonymous, setAnonymous] = useState(false);

  const share = () => {
    const body = text.trim();
    if (containsBlockedWord(body)) {
      Alert.alert('Please reword your request', 'Keep the wall kind and safe for everyone.');
      return;
    }
    actions.postRequest(body, topic, anonymous);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderText label="Cancel" onPress={() => router.back()} />,
          headerRight: () => <HeaderText label="Share" strong disabled={!text.trim()} onPress={share} />,
        }}
      />
      <Screen>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="What can we pray about?"
          placeholderTextColor={colors.muted}
          multiline
          autoFocus
          maxLength={MAX_LENGTH}
          style={styles.input}
          accessibilityLabel="Prayer request"
        />
        <T variant="caption" color={colors.muted}>{text.length}/{MAX_LENGTH}</T>
        <T variant="label" color={colors.muted}>Topic</T>
        <ChipRow>
          {WALL_TOPICS.map((item) => (
            <Chip key={item} label={item} selected={topic === item} onPress={() => setTopic(item)} />
          ))}
        </ChipRow>
        <Group footer="Posts stay on this phone until the shared wall opens. Every post will be reviewed before others see it.">
          <ToggleRow title="Post anonymously" value={anonymous} onChange={setAnonymous} last />
        </Group>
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
    fontFamily: fonts.sans,
    fontSize: type.body.fontSize,
    color: colors.ink,
    textAlignVertical: 'top',
  },
});
