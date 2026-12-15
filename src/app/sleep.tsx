import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { SLEEP_SESSIONS } from '@/data/prayers';
import { useHasPlus } from '@/services/purchases';
import { alpha, colors, radius, size, space } from '@/theme';

export default function Sleep() {
  const insets = useSafeAreaInsets();
  const subscribed = useHasPlus();
  return (
    <Photo name="nightLake" scrim="full" style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + size.touch + space.lg, paddingBottom: insets.bottom + space.xl }]}>
        <T variant="largeTitle" color={colors.white}>Sleep</T>
        <T color={colors.white} style={styles.faint}>Bible stories read slowly, to help you rest.</T>
        {SLEEP_SESSIONS.map((session) => {
          const locked = session.premium && !subscribed;
          return (
            <Press
              key={session.id}
              accessibilityRole="button"
              accessibilityLabel={`${session.title}, ${session.minutes} minutes${locked ? ', Plus' : ''}`}
              onPress={() => router.push(locked ? '/paywall' : `/player/${session.id}`)}
              style={styles.row}>
              <Photo name={session.photo} radius={radius.sm} style={styles.thumb} />
              <View style={styles.flex}>
                <T variant="headline" color={colors.white}>{session.title}</T>
                <T variant="sub" color={colors.white} style={styles.faint}>{session.subtitle} · {session.minutes} min</T>
              </View>
              <View style={styles.action}><Icon name={locked ? 'lock' : 'play'} size={size.iconSmall} color={colors.night} /></View>
            </Press>
          );
        })}
      </ScrollView>
    </Photo>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  content: { paddingHorizontal: space.xl, gap: space.md },
  faint: { opacity: alpha.soft },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: `rgba(255,255,255,${alpha.glass})` },
  action: { width: size.chip, height: size.chip, borderRadius: radius.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  thumb: { width: size.thumb, height: size.thumb },
  flex: { flex: 1, gap: space.xxs },
});
