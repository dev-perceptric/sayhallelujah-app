import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, TextInput } from 'react-native';

import { Chip, ChipRow, Group, Screen, ToggleRow } from '@/components/Controls';
import { showToast } from '@/lib/toast';
import { HeaderText } from '@/components/HeaderText';
import { T } from '@/components/T';
import { containsBlockedWord, WALL_TOPICS } from '@/data/wall';
import { isGuest } from '@/services/account';
import { syncPushToken } from '@/services/push';
import { askForReminders } from '@/services/reminders';
import { shareRequest, WallError } from '@/services/wall';
import { actions, getState, useApp, type WallTopic } from '@/store/app';
import { colors, fonts, radius, size, space, type } from '@/theme';

const MAX_LENGTH = 400;
const MAX_NAME = 40;

export default function Post() {
  const savedName = useApp((s) => s.displayName);
  const [text, setText] = useState('');
  const [topic, setTopic] = useState<WallTopic>('Other');
  const [anonymous, setAnonymous] = useState(!savedName);
  const [name, setName] = useState(savedName);
  const [sending, setSending] = useState(false);
  const body = text.trim();
  const shownName = anonymous ? 'Anonymous' : name.trim();
  const ready = Boolean(body) && Boolean(shownName) && !sending;

  const share = async () => {
    if (containsBlockedWord(body) || containsBlockedWord(shownName)) {
      Alert.alert('Please reword your request', 'Keep the wall kind and safe for everyone.');
      return;
    }
    setSending(true);
    try {
      if (!anonymous) actions.setDisplayName(shownName);
      const post = await shareRequest(body, topic, shownName);
      actions.addMyPost(post.id);
      showToast('Sent. It goes on the wall after a quick review.', { icon: 'hands' });
      // Ask once, so the person hears when someone prays for this request.
      if (getState().reminders.wall && (await askForReminders()) === 'granted') syncPushToken();
      // After the first request, offer once to save the account so the post can be followed on any phone.
      if (!getState().askedToSave && (await isGuest())) {
        actions.markAskedToSave();
        router.replace({ pathname: '/account', params: { reason: 'post' } });
        return;
      }
      router.back();
    } catch (error) {
      setSending(false);
      Alert.alert('Could not share', error instanceof WallError ? error.message : 'Check your connection and try again.');
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderText label="Cancel" onPress={() => router.back()} />,
          headerRight: () => (sending ? <ActivityIndicator color={colors.muted} /> : <HeaderText label="Share" strong disabled={!ready} onPress={share} />),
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
        <T variant="caption" color={colors.muted} style={styles.count}>{text.length}/{MAX_LENGTH}</T>
        <T variant="label" color={colors.muted}>Topic</T>
        <ChipRow>
          {WALL_TOPICS.map((item) => (
            <Chip key={item} label={item} selected={topic === item} onPress={() => setTopic(item)} />
          ))}
        </ChipRow>
        <Group footer="We read every request before it goes on the wall. It usually shows up within a few hours.">
          <ToggleRow title="Post anonymously" value={anonymous} onChange={setAnonymous} last={anonymous} />
          {anonymous ? null : (
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your first name"
              placeholderTextColor={colors.muted}
              maxLength={MAX_NAME}
              autoComplete="given-name"
              textContentType="givenName"
              style={styles.name}
              accessibilityLabel="Your first name"
            />
          )}
        </Group>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: size.verseCard - size.thumb,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: size.hairline,
    borderColor: colors.line,
    padding: space.lg,
    fontFamily: fonts.sans,
    fontSize: type.body.fontSize,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  count: { alignSelf: 'flex-end' },
  name: { minHeight: size.touch + space.sm, paddingHorizontal: space.lg, fontFamily: fonts.sans, fontSize: type.body.fontSize, color: colors.ink },
});
