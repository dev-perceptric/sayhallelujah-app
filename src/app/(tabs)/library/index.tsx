import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip, ChipRow, Empty, Screen, SectionHeader } from '@/components/Controls';
import { Cover } from '@/components/Cover';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { PickCard } from '@/components/PickCard';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { featuredPlan, PLANS, type Plan } from '@/data/plans';
import { SESSIONS, SLEEP_SESSIONS, TOPIC_TILES, type Session } from '@/data/prayers';
import { PICK_TOPICS, type PickTopic } from '@/lib/picks';
import { usePicks } from '@/services/picks';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

const HALF = 2;
const PERCENT = 100;

function Tile({ title, detail, photo, onPress }: { title: string; detail: string; photo: Session['photo']; onPress: () => void }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={`${title}, ${detail}`} onPress={onPress}>
      <Photo name={photo} scrim="bottom" radius={radius.md} style={styles.tile}>
        <T variant="headline" color={colors.white}>{title}</T>
        <T variant="caption" color={colors.white}>{detail}</T>
      </Photo>
    </Press>
  );
}

function SessionRow({ session }: { session: Session }) {
  return (
    <Press accessibilityRole="button" onPress={() => router.push(`/player/${session.id}`)} style={styles.row}>
      {session.cover ? (
        <Cover name={session.cover} crop="square" radius={radius.sm} style={styles.thumb} />
      ) : (
        <Photo name={session.photo} radius={radius.sm} style={styles.thumb} />
      )}
      <View style={styles.flex}>
        <T variant="headline">{session.title}</T>
        <T variant="sub" color={colors.muted}>{session.minutes} min · {session.subtitle}</T>
      </View>
      <Icon name="chevronRight" color={colors.muted} size={size.iconSmall} />
    </Press>
  );
}

const planDetail = (plan: Plan, done: number) => (done > 0 ? `${done} of ${plan.days.length} days` : `${plan.days.length} days · ${plan.minutes} min`);

export default function Library() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<PickTopic>(PICK_TOPICS[0]);
  const picks = usePicks();
  const planDays = useApp((s) => s.planDays);
  const { plan: featured } = featuredPlan();
  const search = query.trim().toLowerCase();
  const sessionHits = SESSIONS.filter((session) => `${session.title} ${session.subtitle}`.toLowerCase().includes(search));
  const planHits = PLANS.filter((plan) => `${plan.title} ${plan.label}`.toLowerCase().includes(search));

  return (
    <>
      <Stack.Screen
        options={{
          headerSearchBarOptions: {
            placeholder: 'Prayers, sleep stories, plans',
            onChangeText: (event) => setQuery(event.nativeEvent.text),
            onCancelButtonPress: () => setQuery(''),
            hideWhenScrolling: false,
          },
        }}
      />
      <Screen>
        {search ? (
          <>
            {sessionHits.map((session) => <SessionRow key={session.id} session={session} />)}
            {planHits.map((plan) => (
              <Press key={plan.id} accessibilityRole="button" onPress={() => router.push(`/plan/${plan.id}`)} style={styles.row}>
                <Photo name={plan.photo} radius={radius.sm} style={styles.thumb} />
                <View style={styles.flex}>
                  <T variant="headline">{plan.title}</T>
                  <T variant="sub" color={colors.muted}>Plan · {planDetail(plan, planDays[plan.id]?.length ?? 0)}</T>
                </View>
                <Icon name="chevronRight" color={colors.muted} size={size.iconSmall} />
              </Press>
            ))}
            {sessionHits.length + planHits.length === 0 ? <Empty title="No matches" body={`Nothing found for "${query.trim()}". Try a topic like peace or sleep.`} /> : null}
          </>
        ) : (
          <>
            <Press accessibilityRole="button" onPress={() => router.push(`/plan/${featured.id}`)}>
              <Photo name={featured.photo} scrim="full" radius={radius.lg} style={styles.featured}>
                <T variant="label" color={colors.white}>{featured.label}</T>
                <T variant="title" color={colors.white}>{featured.title}</T>
                <T variant="sub" color={colors.white}>{planDetail(featured, planDays[featured.id]?.length ?? 0)}</T>
              </Photo>
            </Press>

            <SectionHeader title="Pray about" />
            <View style={styles.grid}>
              {TOPIC_TILES.map((tile) => (
                <Press
                  key={tile.title}
                  accessibilityRole="button"
                  accessibilityLabel={`Pray about ${tile.title}`}
                  onPress={() => router.push(`/player/${tile.session}`)}
                  style={styles.gridItem}>
                  <Cover name={tile.cover} crop="tile" motion="light" scrim="tile" radius={radius.md} style={styles.category}>
                    <T variant="headline" color={colors.white}>{tile.title}</T>
                  </Cover>
                </Press>
              ))}
            </View>

            <SectionHeader title="Sleep" action="See all" onAction={() => router.push('/sleep')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.rail}>
              {SLEEP_SESSIONS.map((session) => (
                <Tile key={session.id} title={session.title} detail={`${session.minutes} min`} photo={session.photo} onPress={() => router.push(`/player/${session.id}`)} />
              ))}
            </ScrollView>

            <SectionHeader title="Plans" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.rail}>
              {PLANS.map((plan) => (
                <Tile key={plan.id} title={plan.title} detail={planDetail(plan, planDays[plan.id]?.length ?? 0)} photo={plan.photo} onPress={() => router.push(`/plan/${plan.id}`)} />
              ))}
            </ScrollView>

            <SectionHeader title="Watch and Listen" />
            <ChipRow scroll>
              {PICK_TOPICS.map((item) => (
                <Chip key={item} label={item} selected={topic === item} onPress={() => setTopic(item)} />
              ))}
            </ChipRow>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.rail}>
              {picks.filter((pick) => pick.topic === topic).map((pick) => <PickCard key={pick.id} pick={pick} />)}
            </ScrollView>
          </>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  featured: { minHeight: size.verseCard, padding: space.xl, justifyContent: 'flex-end', gap: space.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  gridItem: { flexBasis: `${PERCENT / HALF - space.xs}%`, flexGrow: 1 },
  category: { height: size.category, padding: space.md, justifyContent: 'flex-end' },
  bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
  rail: { gap: space.md, paddingHorizontal: space.lg },
  tile: { width: size.tileWidth, height: size.tileHeight, padding: space.md, justifyContent: 'flex-end', gap: space.xxs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, minHeight: size.touch },
  thumb: { width: size.thumb, height: size.thumb },
});
