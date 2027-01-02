import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';

import { Empty, Screen } from '@/components/Controls';
import { T } from '@/components/T';
import { CircleError, fetchBlockedMembers, unblockMember } from '@/services/circles';
import { fetchBlocked, unblock, WallError, type BlockedPerson } from '@/services/wall';
import { alpha, colors, fonts, radius, size, space } from '@/theme';

type Person = BlockedPerson & { place: 'Prayer Wall' | 'Circles' };
type Load = { people: Person[]; loaded: boolean; error: string | null };

const errorText = (error: unknown): string => (error instanceof WallError || error instanceof CircleError ? error.message : 'Could not load the list. Check your connection and try again.');

const blockedOn = (iso: string): string => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/** Wall and circle blocks are kept apart, so an anonymous wall post never shows who in a circle wrote it. */
const fetchPeople = async (): Promise<Person[]> => {
  const [wall, circles] = await Promise.all([fetchBlocked(), fetchBlockedMembers()]);
  return [...wall.map((person) => ({ ...person, place: 'Prayer Wall' as const })), ...circles.map((person) => ({ ...person, place: 'Circles' as const }))];
};

const same = (a: Person, b: Person): boolean => a.id === b.id && a.place === b.place;

export default function Blocked() {
  const [state, setState] = useState<Load>({ people: [], loaded: false, error: null });

  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const people = await fetchPeople();
        if (live) setState({ people, loaded: true, error: null });
      } catch (error) {
        if (live) setState({ people: [], loaded: true, error: errorText(error) });
      }
    };
    load();
    return () => {
      live = false;
    };
  }, []);

  const remove = async (person: Person) => {
    setState((current) => ({ ...current, people: current.people.filter((item) => !same(item, person)) }));
    try {
      await (person.place === 'Circles' ? unblockMember(person.id) : unblock(person.id));
    } catch (error) {
      setState((current) => ({ ...current, people: [person, ...current.people] }));
      Alert.alert('Could not unblock', errorText(error));
    }
  };

  const confirmUnblock = (person: Person) =>
    Alert.alert(`Unblock ${person.name}?`, person.place === 'Circles' ? 'You will see their circle requests again.' : 'Their requests can show up on your Prayer Wall again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Unblock', onPress: () => remove(person) },
    ]);

  const empty = state.loaded && !state.error && state.people.length === 0;

  return (
    <Screen>
      <T variant="sub" color={colors.muted}>
        {"You won't see requests from people you block. They are never told."}
      </T>
      {state.loaded ? null : <ActivityIndicator color={colors.muted} style={styles.loading} />}
      {state.error ? <Empty title="Could not load" body={state.error} /> : null}
      {empty ? <Empty title="No one blocked" body="To block someone, tap ••• on their request." /> : null}
      {state.people.length > 0 ? (
        <View style={styles.group}>
          {state.people.map((person, index) => (
            <View key={`${person.place}-${person.id}`} style={[styles.row, index < state.people.length - 1 && styles.line]}>
              <View style={styles.avatar}>
                <T variant="sub" style={styles.bold}>{person.name.charAt(0)}</T>
              </View>
              <View style={styles.flex}>
                <T variant="body">{person.name}</T>
                <T variant="caption" color={colors.muted}>{person.place} · Blocked {blockedOn(person.since)}</T>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Unblock ${person.name}`}
                onPress={() => confirmUnblock(person)}
                hitSlop={space.sm}
                style={({ pressed }) => [styles.unblock, { opacity: pressed ? alpha.pressed : 1 }]}>
                <T variant="sub" color={colors.accentText} style={styles.bold}>Unblock</T>
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontFamily: fonts.sansSemibold },
  loading: { marginTop: space.xxl },
  group: { backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: size.touch, paddingVertical: space.md },
  line: { borderBottomWidth: size.hairline, borderBottomColor: colors.line },
  avatar: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  unblock: { minHeight: size.touch, justifyContent: 'center', paddingHorizontal: space.sm },
});
