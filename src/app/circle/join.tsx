import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet } from 'react-native';

import { Field, NameField } from '@/components/CircleForm';
import { Screen } from '@/components/Controls';
import { HeaderText } from '@/components/HeaderText';
import { T } from '@/components/T';
import { showToast } from '@/lib/toast';
import { CircleError, joinCircle } from '@/services/circles';
import { actions, useApp } from '@/store/app';
import { colors, fonts, space } from '@/theme';

const CODE_LENGTH = 8;

// Keeps the letters and digits an invite code can hold, so pasted text with spaces or dashes still works.
// Accepts: "abcd-2345" → "ABCD2345". Rejects (drops): "-", " ", "0", "1", "I", "O".
// https://regex101.com/?regex=%5B%5EA-HJ-NP-Z2-9%5D&flags=g
const NOT_CODE_CHARACTER = /[^A-HJ-NP-Z2-9]/g;

const cleanCode = (text: string): string => text.toUpperCase().replace(NOT_CODE_CHARACTER, '').slice(0, CODE_LENGTH);

export default function JoinCircle() {
  const params = useLocalSearchParams<{ code?: string }>();
  const savedName = useApp((s) => s.displayName);
  const [code, setCode] = useState(cleanCode(params.code ?? ''));
  const [me, setMe] = useState(savedName);
  const [joining, setJoining] = useState(false);
  const [wrong, setWrong] = useState(false);
  const ready = code.length === CODE_LENGTH && Boolean(me.trim()) && !joining;

  const join = async () => {
    setJoining(true);
    setWrong(false);
    try {
      actions.setDisplayName(me.trim());
      const id = await joinCircle(code, me);
      if (!id) {
        setJoining(false);
        setWrong(true);
        return;
      }
      showToast('You joined the circle 🙏', { icon: 'people' });
      router.replace({ pathname: '/circle/[id]', params: { id } });
    } catch (error) {
      setJoining(false);
      Alert.alert('Could not join', error instanceof CircleError ? error.message : 'Check your connection and try again.');
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderText label="Cancel" onPress={() => router.back()} />,
          headerRight: () => (joining ? <ActivityIndicator color={colors.muted} /> : <HeaderText label="Join" strong disabled={!ready} onPress={join} />),
        }}
      />
      <Screen>
        <T variant="sub" color={colors.muted}>Ask the person who runs the circle for its 8-letter invite code.</T>
        <T variant="label" color={colors.muted}>Invite code</T>
        <Field
          value={code}
          onChangeText={(text) => {
            setWrong(false);
            setCode(cleanCode(text));
          }}
          placeholder="ABCD2345"
          autoFocus={!code}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={CODE_LENGTH + CODE_LENGTH}
          accessibilityLabel="Invite code"
          style={styles.code}
        />
        {wrong ? <T variant="sub" color={colors.danger}>{"That code didn't match a circle. Check it and try again."}</T> : null}
        <T variant="label" color={colors.muted}>Your name</T>
        <NameField value={me} onChangeText={setMe} />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  code: { fontFamily: fonts.sansSemibold, letterSpacing: space.xs, textAlign: 'center' },
});
