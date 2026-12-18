import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';

import { Field, NameField } from '@/components/CircleForm';
import { Screen } from '@/components/Controls';
import { HeaderText } from '@/components/HeaderText';
import { T } from '@/components/T';
import { containsBlockedWord } from '@/data/wall';
import { showToast } from '@/lib/toast';
import { CircleError, createCircle } from '@/services/circles';
import { actions, useApp } from '@/store/app';
import { colors } from '@/theme';

const IDEAS = 'Like "Smith family", "Tuesday small group" or "College friends".';

export default function NewCircle() {
  const savedName = useApp((s) => s.displayName);
  const [name, setName] = useState('');
  const [me, setMe] = useState(savedName);
  const [saving, setSaving] = useState(false);
  const ready = Boolean(name.trim()) && Boolean(me.trim()) && !saving;

  const create = async () => {
    if (containsBlockedWord(name) || containsBlockedWord(me)) {
      Alert.alert('Please pick another name', 'Keep it kind and safe for everyone.');
      return;
    }
    setSaving(true);
    try {
      actions.setDisplayName(me.trim());
      const id = await createCircle(name, me);
      showToast('Circle started. Invite your people.', { icon: 'people' });
      router.replace({ pathname: '/circle/[id]', params: { id } });
    } catch (error) {
      setSaving(false);
      Alert.alert('Could not start the circle', error instanceof CircleError ? error.message : 'Check your connection and try again.');
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderText label="Cancel" onPress={() => router.back()} />,
          headerRight: () => (saving ? <ActivityIndicator color={colors.muted} /> : <HeaderText label="Start" strong disabled={!ready} onPress={create} />),
        }}
      />
      <Screen>
        <T variant="sub" color={colors.muted}>
          A circle is a private group for people you trust. Only people you invite can see its prayer requests.
        </T>
        <T variant="label" color={colors.muted}>Circle name</T>
        <Field value={name} onChangeText={setName} placeholder="Circle name" autoFocus accessibilityLabel="Circle name" returnKeyType="next" />
        <T variant="caption" color={colors.muted}>{IDEAS}</T>
        <T variant="label" color={colors.muted}>Your name</T>
        <NameField value={me} onChangeText={setMe} />
      </Screen>
    </>
  );
}
