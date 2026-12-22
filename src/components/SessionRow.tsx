import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { Session } from '@/data/prayers';
import { useHasPlus } from '@/services/purchases';
import { colors, radius, size, space } from '@/theme';
import { Cover } from './Cover';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { Press } from './Press';
import { T } from './T';

/** One prayer in a list. `photo` keeps the photo even when there is a drawn cover, for lists where every row shares one. */
export function SessionRow({ session, detail, photo }: { session: Session; detail: string; photo?: boolean }) {
  const subscribed = useHasPlus();
  const locked = session.premium && !subscribed;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${session.title}, ${detail}${locked ? ', Plus' : ''}`}
      onPress={() => router.push(locked ? '/paywall' : `/player/${session.id}`)}
      style={styles.row}>
      {session.cover && !photo ? (
        <Cover name={session.cover} crop="square" radius={radius.sm} style={styles.thumb} />
      ) : (
        <Photo name={session.photo} radius={radius.sm} style={styles.thumb} />
      )}
      <View style={styles.text}>
        <T variant="headline">{session.title}</T>
        <T variant="sub" color={colors.muted}>{detail}</T>
      </View>
      <Icon name={locked ? 'lock' : 'chevronRight'} color={colors.muted} size={size.iconSmall} />
    </Press>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, minHeight: size.touch },
  text: { flex: 1, gap: space.xxs },
  thumb: { width: size.thumb, height: size.thumb },
});
