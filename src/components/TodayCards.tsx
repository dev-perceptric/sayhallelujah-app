import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { refLabel } from '@/data/books';
import { dayLabel, nextPlanDay, planLength, countDone, progressKey, startsOn, type Plan } from '@/data/plans';
import { prayerForDay } from '@/data/prayers';
import { verseForDay } from '@/data/verses';
import { addDays, shortDay, type DayKey } from '@/lib/dates';
import { devotionalFor, devotionalPhoto, monthDay } from '@/lib/devotional';
import { useHasPlus } from '@/services/purchases';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Arch } from './Arch';
import { Progress } from './Controls';
import { Icon, type IconName } from './Icon';
import { Photo } from './Photo';
import { Press } from './Press';
import { T } from './T';

/** A taste of tomorrow, shown once today is done. */
export function TomorrowCard({ today }: { today: DayKey }) {
  const topics = useApp((s) => s.topics);
  const subscribed = useHasPlus();
  const tomorrow = addDays(today, 1);
  const devotional = devotionalFor(monthDay(tomorrow));
  return (
    <Photo name={devotionalPhoto(tomorrow)} scrim="card" radius={radius.lg} style={styles.tomorrow}>
      <T variant="label" color={colors.white}>Waiting for you tomorrow</T>
      <T variant="title3" color={colors.white}>{devotional?.title ?? refLabel(verseForDay(tomorrow, topics))}</T>
      <T variant="sub" color={colors.white}>{refLabel(verseForDay(tomorrow, topics))} · {prayerForDay(tomorrow, topics, subscribed).title}</T>
    </Photo>
  );
}

const LOOK_BACK: readonly { days: number; label: string }[] = [
  { days: 365, label: 'A year ago' },
  { days: 30, label: 'A month ago' },
  { days: 7, label: 'A week ago' },
];

/** Something the person was thankful for a week, a month or a year ago today. */
export function LookBackCard({ today }: { today: DayKey }) {
  const gratitude = useApp((s) => s.gratitude);
  const found = LOOK_BACK.flatMap(({ days, label }) => {
    const entry = gratitude.find((item) => item.day === addDays(today, -days));
    return entry ? [{ label, text: entry.text }] : [];
  })[0];
  if (!found) return null;
  return (
    <Press accessibilityRole="button" accessibilityHint="Opens your gratitude journal" onPress={() => router.push('/me/journal')} style={styles.lookBack}>
      <T variant="label" color={colors.accentText}>{found.label} you gave thanks for</T>
      <T variant="quote" numberOfLines={3}>{found.text}</T>
    </Press>
  );
}

/** A reading plan. Once it's started, one tap opens the next day. */
export function PlanCard({ plan, today }: { plan: Plan; today: DayKey }) {
  const done = useApp((s) => s.planDays[progressKey(plan.id)]);
  const count = countDone(plan, done);
  const next = nextPlanDay(plan, done);
  const day = plan.days[next - 1];
  const starts = startsOn(plan.id);
  const going = Boolean(done?.length) && day;
  const note = starts ? `Starts ${shortDay(starts, today)}` : going ? `${plan.title} · ${dayLabel(plan, next)}` : plan.label;
  const title = going ? day.title : plan.title;
  return (
    <Press accessibilityRole="button" accessibilityLabel={going ? `Continue ${plan.title}. ${day.title}` : `${plan.title}, open plan`} onPress={() => router.push(going ? `/plan/${plan.id}/${next}` : `/plan/${plan.id}`)}>
      <View style={styles.plan}>
        <Photo name={plan.photo} radius={radius.sm} style={styles.planPhoto} />
        <View style={styles.planWords}>
          <T variant="headline" numberOfLines={2}>{title}</T>
          <T variant="sub" color={colors.muted} numberOfLines={1}>{note}</T>
          <View style={styles.planFoot}>
            <View style={styles.flex}><Progress value={count / planLength(plan)} /></View>
            <T variant="caption" color={colors.muted}>{count} of {planLength(plan)}</T>
          </View>
        </View>
      </View>
    </Press>
  );
}

export type QuickLink = { icon: IconName; title: string; detail: string; onPress: () => void };

/** An invitation to send someone a card. */
export function BlessingInvite() {
  return (
    <Press accessibilityRole="button" accessibilityLabel="Send a blessing. A card with a verse and a note from you." onPress={() => router.push('/blessing')} style={styles.invite}>
      <View style={styles.flex}>
        <T variant="title3">Send a blessing 💌</T>
        <T variant="sub" color={colors.muted}>A pretty card with a verse and a note from you.</T>
      </View>
      <View style={styles.fan}>
        <Arch photo="rose" width={size.thumb} height={size.step} style={styles.fanLeft} />
        <Arch photo="lilies" width={size.thumb} height={size.step} style={styles.fanRight} />
      </View>
    </Press>
  );
}

/** A short list of places to go, in one card. */
export function QuickLinks({ links }: { links: readonly QuickLink[] }) {
  return (
    <View style={styles.links}>
      {links.map((link, index) => (
        <View key={link.title} style={index > 0 && styles.linkLine}>
          <Press accessibilityRole="button" accessibilityLabel={`${link.title}. ${link.detail}`} onPress={link.onPress} style={styles.link}>
            <View style={styles.linkIcon}><Icon name={link.icon} color={colors.accentText} /></View>
            <View style={styles.flex}>
              <T variant="headline">{link.title}</T>
              <T variant="sub" color={colors.muted}>{link.detail}</T>
            </View>
            <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
          </Press>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  tomorrow: { minHeight: size.banner, justifyContent: 'center', gap: space.xs, padding: space.lg },
  lookBack: { gap: space.xs, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.accentSoft },
  plan: { flexDirection: 'row', alignItems: 'center', gap: space.lg, padding: space.md, borderRadius: radius.md, backgroundColor: colors.card },
  planPhoto: { width: size.category, height: size.category },
  planWords: { flex: 1, gap: space.xs, paddingRight: space.xs },
  planFoot: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xs },
  invite: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.peach, overflow: 'hidden' },
  fan: { flexDirection: 'row' },
  fanLeft: { transform: [{ rotate: '-7deg' }] },
  fanRight: { marginLeft: -space.lg, transform: [{ rotate: '6deg' }] },
  links: { paddingHorizontal: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  link: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.lg },
  linkLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  linkIcon: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
});
