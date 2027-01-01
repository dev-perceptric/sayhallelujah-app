import { Redirect, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Cover } from '@/components/Cover';
import { Photo } from '@/components/Photo';
import { SessionRow } from '@/components/SessionRow';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { groupById, type PrayerGroup, type Session } from '@/data/prayers';
import { colors, size, space } from '@/theme';

const rowDetail = (session: Session) => [`${session.minutes} min`, session.passage ? refLabel(session.passage) : session.subtitle].join(' · ');

function Header({ group, children }: { group: PrayerGroup; children: ReactNode }) {
  if (group.cover) return <Cover name={group.cover} crop="tile" motion="light" scrim="tile" style={styles.header}>{children}</Cover>;
  return <Photo name={group.photo} scrim="full" style={styles.header}>{children}</Photo>;
}

/** Every prayer in one group: a topic, "Right now", mornings or evenings. */
export default function PrayerGroupScreen() {
  const params = useLocalSearchParams<{ group: string }>();
  const group = groupById(params.group);
  if (!group) return <Redirect href="/library" />;

  return (
    <ScrollView style={styles.root} contentInsetAdjustmentBehavior="never">
      <Header group={group}>
        <T variant="largeTitle" color={colors.white} accessibilityRole="header">{group.title}</T>
        <T variant="sub" color={colors.white}>{group.line}</T>
      </Header>
      <View style={styles.list}>
        {group.sessions.map((session) => <SessionRow key={session.id} session={session} detail={rowDetail(session)} photo />)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  header: { height: size.planHeader, padding: space.xl, justifyContent: 'flex-end', gap: space.xs },
  list: { padding: space.lg, paddingBottom: space.huge, gap: space.xs },
});
