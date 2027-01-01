import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { PSALM_SESSIONS, SLEEP_SESSIONS, type Session } from '@/data/prayers';
import { useHasPlus } from '@/services/purchases';
import { alpha, colors, radius, size, space } from '@/theme';

function SleepRow({ session, detail }: { session: Session; detail: string }) {
  const subscribed = useHasPlus();
  const locked = session.premium && !subscribed;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${session.title}, ${detail}${locked ? ', Plus' : ''}`}
      onPress={() => router.push(locked ? '/paywall' : `/player/${session.id}`)}
      style={styles.row}>
      <Photo name={session.photo} radius={radius.sm} style={styles.thumb} />
      <View style={styles.flex}>
        <T variant="headline" color={colors.white}>{session.title}</T>
        <T variant="sub" color={colors.white} style={styles.faint}>{detail}</T>
      </View>
      <View style={styles.action}><Icon name={locked ? 'lock' : 'play'} size={size.iconSmall} color={colors.night} /></View>
    </Press>
  );
}

export default function Sleep() {
  const insets = useSafeAreaInsets();
  const subscribed = useHasPlus();
  const [first] = PSALM_SESSIONS;
  return (
    <Photo name="nightLake" scrim="full" style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + size.touch + space.lg, paddingBottom: insets.bottom + space.xl }]}>
        <T variant="largeTitle" color={colors.white}>Sleep</T>
        <T color={colors.white} style={styles.faint}>Prayers and Bible stories to help you rest.</T>
        {SLEEP_SESSIONS.map((session) => <SleepRow key={session.id} session={session} detail={`${session.subtitle} · ${session.minutes} min`} />)}
        {first ? (
          <>
            <T variant="title" color={colors.white} style={styles.section}>Psalms, read by real people</T>
            <T color={colors.white} style={styles.faint}>Recorded by volunteers who gave their time and their voice.</T>
            <Button
              label="Play them all night"
              icon={subscribed ? 'moon' : 'lock'}
              variant="white"
              onPress={() => router.push(subscribed ? { pathname: '/player/[id]', params: { id: first.id, all: '1' } } : '/paywall')}
            />
            {PSALM_SESSIONS.map((session) => <SleepRow key={session.id} session={session} detail={`${session.subtitle} · ${session.reader} · ${session.minutes} min`} />)}
          </>
        ) : null}
      </ScrollView>
    </Photo>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  content: { paddingHorizontal: space.xl, gap: space.md },
  faint: { opacity: alpha.soft },
  section: { marginTop: space.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: `rgba(255,255,255,${alpha.glass})` },
  action: { width: size.chip, height: size.chip, borderRadius: radius.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  thumb: { width: size.thumb, height: size.thumb },
  flex: { flex: 1, gap: space.xxs },
});
