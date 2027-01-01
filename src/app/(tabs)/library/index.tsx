import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip, ChipRow, Empty, Screen, SectionHeader } from '@/components/Controls';
import { Cover } from '@/components/Cover';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { PhotoTag } from '@/components/PhotoTag';
import { PickCard } from '@/components/PickCard';
import { Press } from '@/components/Press';
import { SessionRow } from '@/components/SessionRow';
import { T } from '@/components/T';
import { countDone, featuredPlan, PLAN_GROUPS, planLength, PLANS, progressKey, type Plan, type PlanGroup } from '@/data/plans';
import { EVENING_GROUP, MORNING_GROUP, NOW_GROUP, PSALM_SESSIONS, SESSIONS, SLEEP_SESSIONS, TOPIC_GROUPS, type PrayerGroup, type Session } from '@/data/prayers';
import { PICK_TOPICS, type PickTopic } from '@/lib/picks';
import { useHasPlus } from '@/services/purchases';
import { usePicks } from '@/services/picks';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

const HALF = 2;
const PSALMS_SHOWN = 5;
const PERCENT = 100;

function Tile({ title, detail, photo, locked, onPress }: { title: string; detail: string; photo: Session['photo']; locked?: boolean; onPress: () => void }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={`${title}, ${detail}${locked ? ', Plus' : ''}`} onPress={onPress}>
      <Photo name={photo} scrim="bottom" radius={radius.md} style={styles.tile}>
        <PhotoTag label={detail} icon={locked ? 'lock' : undefined} />
        <T variant="headline" color={colors.white}>{title}</T>
      </Photo>
    </Press>
  );
}

/** A small card for a one-minute prayer. */
function NowCard({ session }: { session: Session }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={`${session.title}, one minute`} onPress={() => router.push(`/player/${session.id}`)} style={styles.now}>
      <Photo name={session.photo} radius={radius.sm} style={styles.thumb} />
      <View style={styles.flex}>
        <T variant="headline" numberOfLines={2}>{session.title}</T>
        <T variant="caption" color={colors.muted}>{session.minutes} min</T>
      </View>
    </Press>
  );
}

/** Opens the list of prayers, or goes straight to the prayer when there is only one. */
const openGroup = (group: PrayerGroup) => {
  const [first, second] = group.sessions;
  router.push(first && !second ? `/player/${first.id}` : `/prayers/${group.id}`);
};

const planDetail = (plan: Plan, planDays: Record<string, number[]>) => {
  const done = countDone(plan, planDays[progressKey(plan.id)]);
  return done > 0 ? `${done} of ${planLength(plan)} days` : `${planLength(plan)} days`;
};

export default function Library() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<PickTopic>(PICK_TOPICS[0]);
  const [planGroup, setPlanGroup] = useState<PlanGroup>(PLAN_GROUPS[0]);
  const picks = usePicks();
  const subscribed = useHasPlus();
  const planDays = useApp((s) => s.planDays);
  const { plan: featured } = featuredPlan();
  const search = query.trim().toLowerCase();
  const sessionHits = [...SESSIONS, ...PSALM_SESSIONS].filter((session) => `${session.title} ${session.subtitle}`.toLowerCase().includes(search));
  const planHits = PLANS.filter((plan) => `${plan.title} ${plan.label} ${plan.group}`.toLowerCase().includes(search));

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
            {sessionHits.map((session) => <SessionRow key={session.id} session={session} detail={`${session.minutes} min · ${session.subtitle}`} />)}
            {planHits.map((plan) => (
              <Press key={plan.id} accessibilityRole="button" onPress={() => router.push(`/plan/${plan.id}`)} style={styles.row}>
                <Photo name={plan.photo} radius={radius.sm} style={styles.thumb} />
                <View style={styles.flex}>
                  <T variant="headline">{plan.title}</T>
                  <T variant="sub" color={colors.muted}>Plan · {planDetail(plan, planDays)}</T>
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
                <PhotoTag label={planDetail(featured, planDays)} />
                <View>
                  <T variant="title" color={colors.white}>{featured.title}</T>
                  <T variant="sub" color={colors.white}>{featured.minutes} min a day</T>
                </View>
              </Photo>
            </Press>

            <SectionHeader title="Pray about" />
            <View style={styles.grid}>
              {TOPIC_GROUPS.map((group) => (
                <Press
                  key={group.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Pray about ${group.title}`}
                  onPress={() => openGroup(group)}
                  style={styles.gridItem}>
                  <Cover name={group.cover} crop="tile" scrim="tile" radius={radius.md} style={styles.category}>
                    <T variant="headline" color={colors.white}>{group.title}</T>
                  </Cover>
                </Press>
              ))}
            </View>

            <SectionHeader title={NOW_GROUP.title} action="See all" onAction={() => openGroup(NOW_GROUP)} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.rail}>
              {NOW_GROUP.sessions.map((session) => <NowCard key={session.id} session={session} />)}
            </ScrollView>

            <SectionHeader title="Every day" />
            <View style={styles.grid}>
              {[MORNING_GROUP, EVENING_GROUP].map((group) => (
                <Press key={group.id} accessibilityRole="button" accessibilityLabel={`${group.title}, ${group.sessions.length} prayers`} onPress={() => openGroup(group)} style={styles.gridItem}>
                  <Photo name={group.photo} scrim="bottom" radius={radius.md} style={styles.daily}>
                    <T variant="headline" color={colors.white}>{group.title}</T>
                    <T variant="caption" color={colors.white}>{group.sessions.length} prayers</T>
                  </Photo>
                </Press>
              ))}
            </View>

            <SectionHeader title="Sleep" action="See all" onAction={() => router.push('/sleep')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.rail}>
              {[...SLEEP_SESSIONS, ...PSALM_SESSIONS.slice(0, PSALMS_SHOWN)].map((session) => (
                <Tile key={session.id} title={session.title} detail={`${session.minutes} min`} photo={session.photo} locked={session.premium && !subscribed} onPress={() => router.push(session.premium && !subscribed ? '/paywall' : `/player/${session.id}`)} />
              ))}
            </ScrollView>

            <SectionHeader title="Plans" action="See all" onAction={() => router.push('/plans')} />
            <ChipRow scroll>
              {PLAN_GROUPS.map((item) => (
                <Chip key={item} label={item} selected={planGroup === item} onPress={() => setPlanGroup(item)} />
              ))}
            </ChipRow>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.rail}>
              {PLANS.filter((plan) => plan.group === planGroup).map((plan) => (
                <Tile key={plan.id} title={plan.title} detail={planDetail(plan, planDays)} photo={plan.photo} onPress={() => router.push(`/plan/${plan.id}`)} />
              ))}
            </ScrollView>

            <SectionHeader title="Watch and Listen" action="See all" onAction={() => router.push('/watch')} />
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
  featured: { minHeight: size.verseCard, padding: space.lg, justifyContent: 'space-between', gap: space.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  gridItem: { flexBasis: `${PERCENT / HALF - space.xs}%`, flexGrow: 1 },
  daily: { height: size.banner, padding: space.md, justifyContent: 'flex-end', gap: space.xxs },
  now: { width: size.verseCard + size.thumb, flexDirection: 'row', alignItems: 'center', padding: space.sm, gap: space.md, borderRadius: radius.md, backgroundColor: colors.card },
  category: { height: size.category, padding: space.md, justifyContent: 'flex-end' },
  bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
  rail: { gap: space.md, paddingHorizontal: space.lg },
  tile: { width: size.tileWidth, height: size.tileHeight, padding: space.md, justifyContent: 'space-between', gap: space.xxs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, minHeight: size.touch },
  thumb: { width: size.thumb, height: size.thumb },
});
