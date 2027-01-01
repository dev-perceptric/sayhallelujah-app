import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, TextInput } from 'react-native';

import { Screen } from '@/components/Controls';
import { HeaderText } from '@/components/HeaderText';
import { T } from '@/components/T';
import { containsBlockedWord } from '@/data/wall';
import { showToast } from '@/lib/toast';
import { syncPushToken } from '@/services/push';
import { askForReminders } from '@/services/reminders';
import { CircleError, shareCircleRequest } from '@/services/circles';
import { getState } from '@/store/app';
import { colors, fonts, radius, size, space, type } from '@/theme';

const MAX_LENGTH = 400;

export default function CircleRequest() {
  const { id, name, draft } = useLocalSearchParams<{ id: string; name?: string; draft?: string }>();
  const [text, setText] = useState((draft ?? '').slice(0, MAX_LENGTH));
  const [sending, setSending] = useState(false);
  const body = text.trim();
  const ready = Boolean(body) && !sending;

  const share = async () => {
    if (containsBlockedWord(body)) {
      Alert.alert('Please reword your request', 'Keep it kind and safe for everyone.');
      return;
    }
    setSending(true);
    try {
      await shareCircleRequest(id, body, getState().displayName || 'Friend');
      showToast(`Sent to ${name ?? 'your circle'}`, { icon: 'hands' });
      // Ask once, so the person hears when their circle prays.
      if (getState().reminders.wall && (await askForReminders()) === 'granted') syncPushToken();
      router.back();
    } catch (error) {
      setSending(false);
      Alert.alert('Could not share', error instanceof CircleError ? error.message : 'Check your connection and try again.');
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: name ? `Ask ${name}` : 'Ask your circle',
          headerLeft: () => <HeaderText label="Cancel" onPress={() => router.back()} />,
          headerRight: () => (sending ? <ActivityIndicator color={colors.muted} /> : <HeaderText label="Share" strong disabled={!ready} onPress={share} />),
        }}
      />
      <Screen>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="What can your circle pray about?"
          placeholderTextColor={colors.muted}
          multiline
          autoFocus
          maxLength={MAX_LENGTH}
          style={styles.input}
          accessibilityLabel="Prayer request"
        />
        <T variant="caption" color={colors.muted} style={styles.count}>{text.length}/{MAX_LENGTH}</T>
        <T variant="caption" color={colors.muted}>Only people in this circle can see it. They get an alert so they can pray right away.</T>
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
});
