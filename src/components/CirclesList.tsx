import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { DropIn } from '@/components/DropIn';
import { Icon } from '@/components/Icon';
import { PillButton } from '@/components/PillButton';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import type { Circle } from '@/services/circles';
import { colors, fonts, radius, size, space } from '@/theme';

/** Cards after this many appear together, so a long list doesn't trickle in. */
const MAX_STAGGER = 4;
const FIRST_CARD_ORDER = 6;

const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

const startCircle = () => router.push('/circle/new');
const joinCircle = () => router.push('/circle/join');

/** How many names a circle card lists before "and N others". */
const NAMES_SHOWN = 2;

/** Names of the first few members, like "Ann, Ben and 3 more". */
const whoIsIn = (circle: Circle): string => {
  const names = circle.members.map((member) => member.name);
  if (names.length <= NAMES_SHOWN) return names.join(' and ');
  return `${names.slice(0, NAMES_SHOWN).join(', ')} and ${plural(names.length - NAMES_SHOWN, 'other', 'others')}`;
};

function CircleCard({ circle }: { circle: Circle }) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${circle.name}, ${plural(circle.members.length, 'member', 'members')}`}
      onPress={() => router.push({ pathname: '/circle/[id]', params: { id: circle.id } })}
      style={styles.card}>
      <View style={styles.badge}>
        <T variant="headline" color={colors.accentText}>{circle.name.charAt(0).toUpperCase()}</T>
      </View>
      <View style={styles.flex}>
        <T variant="callout" style={styles.semibold} numberOfLines={1}>{circle.name}</T>
        <T variant="caption" color={colors.muted} numberOfLines={1}>
          {plural(circle.members.length, 'member', 'members')} · {whoIsIn(circle)}
        </T>
      </View>
      <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} weight="semibold" />
    </Press>
  );
}

export function CirclesList({ circles, loaded, error, onRetry }: { circles: Circle[]; loaded: boolean; error: string | null; onRetry: () => void }) {
  return (
    <>
      <DropIn order={FIRST_CARD_ORDER - 1} style={styles.toolbar}>
        <PillButton icon="plus" label="Start a circle" onWhite onPress={startCircle} />
        <PillButton icon="people" label="Join with a code" onWhite onPress={joinCircle} />
      </DropIn>
      {!loaded ? <ActivityIndicator color={colors.muted} style={styles.loading} /> : null}
      {loaded && error && circles.length === 0 ? (
        <View style={styles.quiet}>
          <T variant="title" center>{"Couldn't load your circles"}</T>
          <T variant="sub" color={colors.muted} center>{error}</T>
          <Button label="Try again" variant="outline" onPress={onRetry} style={styles.quietBtn} />
        </View>
      ) : null}
      {loaded && !error && circles.length === 0 ? (
        <DropIn order={FIRST_CARD_ORDER} style={styles.quiet}>
          <View style={styles.quietIcon}><Icon name="people" color={colors.accentText} size={size.iconLarge} /></View>
          <T variant="title" center>Pray with your people</T>
          <T variant="sub" color={colors.muted} center>
            A circle is a private group for family, friends or your church. Share requests that only they can see, and know when they pray.
          </T>
          <Button label="Start a circle" icon="plus" onPress={startCircle} style={styles.quietBtn} />
          <Button label="Join with a code" variant="outline" onPress={joinCircle} style={styles.stretch} />
        </DropIn>
      ) : null}
      {circles.map((circle, index) => (
        <DropIn key={circle.id} order={FIRST_CARD_ORDER + Math.min(index, MAX_STAGGER)}>
          <CircleCard circle={circle} />
        </DropIn>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
  stretch: { alignSelf: 'stretch' },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  loading: { marginVertical: space.xxl },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  badge: { width: size.thumb, height: size.thumb, borderRadius: radius.md, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  quiet: { alignItems: 'center', gap: space.sm, paddingVertical: space.xxl, paddingHorizontal: space.lg, backgroundColor: colors.card, borderRadius: radius.lg },
  quietIcon: { width: size.thumb, height: size.thumb, borderRadius: radius.pill, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  quietBtn: { alignSelf: 'stretch', marginTop: space.sm },
});
