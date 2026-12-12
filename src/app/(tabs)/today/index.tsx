import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Progress, SectionHeader } from '@/components/Controls';
import { DropIn, DropWords } from '@/components/DropIn';
import { Dropdown, dropdownLayout } from '@/components/Dropdown';
import { Icon, type IconName } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { StreakPill, WeekRow } from '@/components/Streak';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import { featuredPlan } from '@/data/plans';
import { prayerForDay, SESSIONS, sessionById } from '@/data/prayers';
import { verseForDay } from '@/data/verses';
import { greeting, todayKey } from '@/lib/dates';
import { pick, showMenu } from '@/lib/pick';
import { useStreak } from '@/lib/streak';
import { actions, useApp, type Background, type BibleVersion, type DayStep } from '@/store/app';
import { alpha, colors, fonts, radius, size, space } from '@/theme';

type Step = DayStep | 'thanks';

const HERO_HEIGHT = 440;
const TAB_BAR_SPACE = 96;
const MAX_THANKS = 280;
const VERSIONS: readonly BibleVersion[] = ['KJV', 'WEB'];
const NOON = 12;
const FIVE_PM = 17;
const MIDNIGHT = 24;

/** The photo and opening line change with the time of day. */
const MOMENTS: readonly { until: number; photo: PhotoKey; line: string }[] = [
  { until: NOON, photo: 'walk', line: 'Before the day gets loud, take a few minutes with God.' },
  { until: FIVE_PM, photo: 'pines', line: 'Halfway through the day. Breathe, and come back to Him.' },
  { until: MIDNIGHT, photo: 'dusk', line: 'The day is almost done. Hand it back to God.' },
];

const SOUND: Record<Background, string> = {
  Piano: ' with soft piano',
  Rain: ' with gentle rain',
  Choir: ' with a quiet choir',
  None: '',
};

/** Ideas that turn into the question in the gratitude box. */
const IDEAS: readonly { label: string; question: string }[] = [
  { label: 'A person', question: 'Who made today a little better?' },
  { label: 'Something small', question: 'What small thing made you smile?' },
  { label: 'A prayer answered', question: 'Where did God come through for you?' },
];
const DEFAULT_QUESTION = 'One small thing is enough.';

const STEP_ORDER: readonly Step[] = ['verse', 'prayer', 'thanks'];

const nudge = (doneToday: boolean, left: number): string => {
  if (doneToday) return 'You showed up today. That matters. See you tomorrow.';
  if (left === 0) return 'All done. Say it and close out the day.';
  return `${left} left, or say it now. Showing up is what counts.`;
};

export default function Today() {
  const insets = useSafeAreaInsets();
  const today = todayKey();
  const now = new Date();
  const topics = useApp((s) => s.topics);
  const version = useApp((s) => s.version);
  const voice = useApp((s) => s.voice);
  const background = useApp((s) => s.background);
  const displayName = useApp((s) => s.displayName);
  const steps = useApp((s) => s.steps);
  const subscribed = useApp((s) => Boolean(s.trialStartedOn));
  const thanks = useApp((s) => s.gratitude.find((entry) => entry.day === today));
  const planDays = useApp((s) => s.planDays);
  const streak = useStreak();

  const moment = MOMENTS.find((item) => now.getHours() < item.until) ?? MOMENTS[0]!;
  const verse = verseForDay(today, topics);
  const { data: verseLines } = usePassage(version, verse);
  const [prayerId, setPrayerId] = useState<string | null>(null);
  const prayer = (prayerId ? sessionById(prayerId) : undefined) ?? prayerForDay(today, topics);
  const { plan, dayNumber } = featuredPlan();
  const planDone = planDays[plan.id]?.length ?? 0;

  const done: Record<Step, boolean> = {
    verse: steps.verse === today,
    prayer: steps.prayer === today,
    thanks: Boolean(thanks),
  };
  const doneCount = STEP_ORDER.filter((step) => done[step]).length;
  const [open, setOpen] = useState<Step | null>(() => STEP_ORDER.find((step) => !done[step]) ?? null);
  const [draft, setDraft] = useState(thanks?.text ?? '');
  const [question, setQuestion] = useState(DEFAULT_QUESTION);

  const toggle = (step: Step) => {
    const next = open === step ? null : step;
    setOpen(next);
    if (next === 'verse') actions.markStep('verse');
  };

  const saveThanks = () => {
    if (!draft.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    actions.saveGratitude(draft.trim());
    setOpen(null);
  };

  const choosePrayer = () =>
    showMenu(
      'Pick a prayer',
      SESSIONS.filter((session) => session.kind === 'prayer' && (subscribed || !session.premium)).map((session) => ({
        label: `${session.title} · ${session.minutes} min`,
        run: () => setPrayerId(session.id),
      })),
    );

  const sayHallelujah = () => {
    if (streak.doneToday) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    actions.sayHallelujah();
    router.push('/celebrate');
  };

  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const hello = displayName ? `${greeting(now)}, ${displayName}` : greeting(now);

  return (
    <ScrollView style={styles.screen} contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}>
      <Photo name={moment.photo} scrim="hero" style={[styles.hero, { height: HERO_HEIGHT + insets.top, paddingTop: insets.top + space.sm }]}>
        <View style={styles.heroTop}>
          <DropIn>
            <T variant="label" color={colors.white}>{dateLabel}</T>
          </DropIn>
          <DropIn order={1}>
            <StreakPill streak={streak.current} onPress={() => router.push('/me')} />
          </DropIn>
        </View>
        <View style={styles.heroBottom}>
          <DropWords text={hello} variant="display" color={colors.white} order={1} />
          <DropIn order={4}>
            <T variant="callout" color={colors.white} style={styles.heroLine}>{moment.line}</T>
          </DropIn>
          <DropIn order={5} style={styles.weekGlass}>
            <WeekRow streak={streak} />
          </DropIn>
        </View>
      </Photo>

      <View style={styles.sheet}>
        <DropIn order={5} style={styles.card}>
          <View style={styles.cardHead}>
            <T variant="title" accessibilityRole="header">Your time with God</T>
            <T variant="caption" color={colors.muted} style={styles.bold}>{doneCount} of {STEP_ORDER.length}</T>
          </View>
          <Progress value={doneCount / STEP_ORDER.length} />

          <Dropdown step={1} title="Read today's verse" detail={`${refLabel(verse)} · ${version}`} done={done.verse} open={open === 'verse'} onToggle={() => toggle('verse')}>
            <T variant="verse">{verseLines ? passageText(verseLines) : ' '}</T>
            <View style={styles.actions}>
              <SmallButton icon="share" label="Share verse" iconOnly onPress={() => router.push({ pathname: '/share', params: { book: verse.book, chapter: verse.chapter, from: verse.from, to: verse.to ?? verse.from } })} />
              <SmallButton icon="book" label="Full chapter" onPress={() => {
                actions.setLastRead(verse.book, verse.chapter);
                router.push('/bible');
              }} />
              <SmallButton icon="chevronDown" label={version} trailing onPress={() => pick('Bible version', VERSIONS, actions.setVersion)} />
            </View>
          </Dropdown>

          <Dropdown step={2} title={prayer.title} detail={`${prayer.minutes} min · read by ${voice}${SOUND[background]}`} done={done.prayer} open={open === 'prayer'} onToggle={() => toggle('prayer')}>
            {prayer.body?.[0] ? <T variant="quote" color={colors.muted}>{prayer.body[0]}</T> : null}
            <View style={styles.actions}>
              <Button label={`Start · ${prayer.minutes} min`} icon="play" onPress={() => router.push(`/player/${prayer.id}`)} style={styles.grow} />
              <SmallButton icon="chevronDown" label="Pick another" trailing onPress={choosePrayer} />
            </View>
          </Dropdown>

          <Dropdown step={3} title="Give thanks" detail={thanks ? thanks.text : 'Write down one good thing from today'} done={done.thanks} open={open === 'thanks'} onToggle={() => toggle('thanks')} last>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder={question}
              placeholderTextColor={colors.muted}
              multiline
              maxLength={MAX_THANKS}
              accessibilityLabel="What are you thankful for today?"
              style={styles.input}
            />
            <View style={styles.ideas}>
              {IDEAS.map((idea) => (
                <Pressable key={idea.label} accessibilityRole="button" onPress={() => setQuestion(idea.question)} style={[styles.idea, question === idea.question && styles.ideaOn]}>
                  <T variant="caption" color={question === idea.question ? colors.white : colors.ink} style={styles.bold}>{idea.label}</T>
                </Pressable>
              ))}
            </View>
            <Button label={thanks ? 'Update' : 'Save'} variant="sage" disabled={!draft.trim()} onPress={saveThanks} />
          </Dropdown>
        </DropIn>

        <Animated.View layout={dropdownLayout} style={styles.stack}>
          <DropIn order={6}>
            <Button
              label={streak.doneToday ? 'Hallelujah! Done for today' : 'Say Hallelujah'}
              variant={streak.doneToday ? 'ink' : 'sage'}
              onPress={sayHallelujah}
              accessibilityHint="Marks today as done and keeps your streak going"
            />
          </DropIn>
          <T variant="caption" color={colors.muted} center>{nudge(streak.doneToday, STEP_ORDER.length - doneCount)}</T>

          <SectionHeader title="For later" />
          <DropIn order={7}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${plan.title}, open plan`} onPress={() => router.push(`/plan/${plan.id}`)}>
              <Photo name={plan.photo} scrim="left" radius={radius.lg} style={styles.plan}>
                <T variant="label" color={colors.white}>{dayNumber ? `${plan.label} · Day ${dayNumber} of ${plan.days.length}` : plan.label}</T>
                <T variant="title" color={colors.white}>{plan.title}</T>
                <View style={styles.planFoot}>
                  <View style={styles.flex}><Progress value={planDone / plan.days.length} light /></View>
                  <T variant="caption" color={colors.white}>{planDone} of {plan.days.length} read</T>
                </View>
              </Photo>
            </Pressable>
          </DropIn>
          <DropIn order={8} style={styles.tiles}>
            <Tile photo="dusk" label="Tonight · 3 min" title="Evening reflection" icon="moon" onPress={() => router.push('/player/evening')} />
            <Tile photo="nightLake" label="Can't sleep?" title="Bible stories for bed" icon="moon" onPress={() => router.push('/sleep')} />
          </DropIn>
          <DropIn order={9}>
            <Pressable accessibilityRole="button" onPress={() => router.push('/pray')} style={({ pressed }) => [styles.wall, { opacity: pressed ? alpha.pressed : 1 }]}>
              <View style={styles.wallIcon}><Icon name="hands" color={colors.sageText} /></View>
              <View style={styles.flex}>
                <T variant="headline">Pray for someone today</T>
                <T variant="sub" color={colors.muted}>Requests from people all over. One tap says you prayed.</T>
              </View>
              <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
            </Pressable>
          </DropIn>
        </Animated.View>
      </View>
    </ScrollView>
  );
}

function SmallButton({ icon, label, onPress, trailing, iconOnly }: { icon: IconName; label: string; onPress: () => void; trailing?: boolean; iconOnly?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={space.xs} style={({ pressed }) => [styles.small, trailing && styles.smallTrailing, iconOnly && styles.smallRound, { opacity: pressed ? alpha.pressed : 1 }]}>
      <Icon name={icon} size={size.iconSmall} />
      {iconOnly ? null : <T variant="sub" style={styles.bold}>{label}</T>}
    </Pressable>
  );
}

function Tile({ photo, label, title, icon, onPress }: { photo: PhotoKey; label: string; title: string; icon: IconName; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={styles.flex}>
      <Photo name={photo} scrim="bottom" radius={radius.md} style={styles.tile}>
        <Icon name={icon} color={colors.white} size={size.icon} />
        <View>
          <T variant="label" color={colors.white}>{label}</T>
          <T variant="headline" color={colors.white}>{title}</T>
        </View>
      </Photo>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  bold: { fontFamily: fonts.sansSemibold },
  hero: { paddingHorizontal: space.xl, paddingBottom: space.huge, justifyContent: 'space-between' },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: size.touch },
  heroBottom: { gap: space.md },
  heroLine: { opacity: alpha.soft, maxWidth: size.verseCard + size.tileWidth },
  weekGlass: { marginTop: space.sm, padding: space.sm, borderRadius: radius.pill, backgroundColor: colors.glass },
  sheet: { marginTop: -space.xxl, paddingHorizontal: space.lg, gap: space.md },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: space.xs, gap: space.md, borderWidth: size.hairline, borderColor: colors.line },
  cardHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  small: { minHeight: size.chip, flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line, backgroundColor: colors.cream },
  smallTrailing: { flexDirection: 'row-reverse' },
  smallRound: { width: size.chip, paddingHorizontal: 0, justifyContent: 'center' },
  input: { minHeight: size.banner, borderRadius: radius.sm, backgroundColor: colors.cream, padding: space.md, fontFamily: fonts.serifLightItalic, fontSize: size.icon, color: colors.ink, textAlignVertical: 'top' },
  ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  idea: { minHeight: size.chip - space.xs, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line },
  ideaOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  stack: { gap: space.md, marginTop: space.sm },
  plan: { minHeight: size.tileHeight, padding: space.xl, justifyContent: 'flex-end', gap: space.xs },
  planFoot: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.sm },
  tiles: { flexDirection: 'row', gap: space.md },
  tile: { height: size.tileHeight, padding: space.lg, justifyContent: 'space-between' },
  wall: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.sageSoft },
  wallIcon: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
