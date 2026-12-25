import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeOut, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Confetti } from '@/components/Confetti';
import { Progress, SectionHeader } from '@/components/Controls';
import { DropIn, DropWords } from '@/components/DropIn';
import { Dropdown, dropdownLayout } from '@/components/Dropdown';
import { Icon, type IconName } from '@/components/Icon';
import { Breathe, Tick } from '@/components/Motion';
import { PillButton } from '@/components/PillButton';
import { RecapCard } from '@/components/RecapCard';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { Motes, SkyTint } from '@/components/Sky';
import { StreakPill, WeekRow } from '@/components/Streak';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import { featuredPlan } from '@/data/plans';
import { eveningForDay, prayerForDay, prayersForDay, sessionById } from '@/data/prayers';
import { verseForDay } from '@/data/verses';
import { greeting, todayKey } from '@/lib/dates';
import { pick, showMenu } from '@/lib/pick';
import { useStreak } from '@/lib/streak';
import { versePhoto } from '@/lib/versePhoto';
import { useVoice } from '@/lib/voice';
import { useHasPlus } from '@/services/purchases';
import { actions, useApp, type Background, type BibleVersion, type DayStep } from '@/store/app';
import { colors, fonts, motion, radius, size, space } from '@/theme';

type Step = DayStep | 'thanks';

const HERO_HEIGHT = 390;
const TAB_BAR_SPACE = 96;
const MAX_THANKS = 280;
/** Keeps the "Pick a prayer" menu short enough to fit on a small phone. */
const MENU_PRAYERS = 8;
const VERSIONS: readonly BibleVersion[] = ['KJV', 'WEB'];
const NOON = 12;
const FIVE_PM = 17;
const MIDNIGHT = 24;
/** How far you scroll before the hero text has faded out. */
const HERO_FADE = 260;
const HERO_LIFT = 0.25;
/** The burst starts near the card, a bit under the middle of the screen. */
const BURST_FROM = 0.62;

/** The photo and opening line change with the time of day. */
const MOMENTS: readonly { until: number; photo: PhotoKey; emoji: string; line: string }[] = [
  { until: NOON, photo: 'walk', emoji: '☀️', line: 'Before the day gets loud, take a few minutes with God.' },
  { until: FIVE_PM, photo: 'pines', emoji: '🌤️', line: 'Halfway through the day. Breathe, and come back to Him.' },
  { until: MIDNIGHT, photo: 'dusk', emoji: '🌙', line: 'The day is almost done. Hand it back to God.' },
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
  const voice = useVoice();
  const background = useApp((s) => s.background);
  const displayName = useApp((s) => s.displayName);
  const steps = useApp((s) => s.steps);
  const subscribed = useHasPlus();
  const thanks = useApp((s) => s.gratitude.find((entry) => entry.day === today));
  const planDays = useApp((s) => s.planDays);
  const streak = useStreak();

  const moment = MOMENTS.find((item) => now.getHours() < item.until) ?? MOMENTS[0]!;
  const verse = verseForDay(today, topics);
  const { data: verseLines } = usePassage(version, verse);
  const [prayerId, setPrayerId] = useState<string | null>(null);
  const prayer = (prayerId ? sessionById(prayerId) : undefined) ?? prayerForDay(today, topics, subscribed);
  const tonight = eveningForDay(today, topics, subscribed);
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
  const [burst, setBurst] = useState(0);
  const allDone = doneCount === STEP_ORDER.length;

  /** Finishing the last step sets off confetti, once, when it happens. */
  const wasAllDone = useRef(allDone);
  useEffect(() => {
    if (allDone && !wasAllDone.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setBurst((count) => count + 1);
    }
    wasAllDone.current = allDone;
  }, [allDone]);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });
  const heroText = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, HERO_FADE], [1, 0], 'clamp'),
    transform: [{ translateY: Math.max(0, scrollY.value) * HERO_LIFT }],
  }));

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
    showMenu('Pick a prayer', [
      ...prayersForDay(today, topics, subscribed).slice(0, MENU_PRAYERS).map((session) => ({
        label: `${session.title} · ${session.minutes} min`,
        run: () => setPrayerId(session.id),
      })),
      { label: 'See every prayer', run: () => router.push('/library') },
    ]);

  const sayHallelujah = () => {
    if (streak.doneToday) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    actions.sayHallelujah();
    router.push('/celebrate');
  };

  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const hello = `${displayName ? `${greeting(now)}, ${displayName}` : greeting(now)}\u00A0${moment.emoji}`;

  return (
    <View style={styles.screen}>
    <Animated.ScrollView
      style={styles.screen}
      onScroll={onScroll}
      scrollEventThrottle={16}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}>
      <Photo
        name={moment.photo}
        scrim="hero"
        drift
        scrollY={scrollY}
        overlay={
          <>
            <SkyTint />
            <Motes height={HERO_HEIGHT + insets.top} />
          </>
        }
        style={[styles.hero, { minHeight: HERO_HEIGHT + insets.top, paddingTop: insets.top + space.sm }]}>
        <View style={styles.heroTop}>
          <DropIn style={styles.flex}>
            <T variant="label" color={colors.white}>{dateLabel}</T>
          </DropIn>
          <DropIn order={1}>
            <StreakPill streak={streak.current} onPress={() => router.push('/me')} />
          </DropIn>
        </View>
        <Animated.View style={[styles.heroBottom, heroText]}>
          <DropWords text={hello} variant="display" color={colors.white} order={1} />
          <DropIn order={4}>
            <T variant="callout" color={colors.white} style={styles.heroLine}>{moment.line}</T>
          </DropIn>
          <DropIn order={5} style={styles.weekGlass}>
            <WeekRow streak={streak} />
          </DropIn>
        </Animated.View>
      </Photo>

      <View style={styles.sheet}>
        <DropIn order={5} style={styles.card}>
          <View style={styles.cardHead}>
            <T variant="title" accessibilityRole="header">Your time with God</T>
            <View style={styles.count}>
              <Tick variant="caption" color={allDone ? colors.sageText : colors.muted} style={styles.bold} value={doneCount} />
              <T variant="caption" color={allDone ? colors.sageText : colors.muted} style={styles.bold}> of {STEP_ORDER.length}</T>
            </View>
          </View>
          <Progress value={doneCount / STEP_ORDER.length} />
          {allDone && !streak.doneToday ? (
            <Animated.View entering={FadeInDown.duration(motion.base)} exiting={FadeOut.duration(motion.fast)} style={styles.allDone}>
              <T style={styles.allDoneEmoji} accessible={false}>🎉</T>
              <View style={styles.flex}>
                <T variant="headline" color={colors.sageText}>All 3 done!</T>
                <T variant="sub" color={colors.sageText}>Say Hallelujah to close out the day.</T>
              </View>
            </Animated.View>
          ) : null}

          <Dropdown step={1} emoji="📖" title="Read today's verse" detail={`${refLabel(verse)} · ${version}`} done={done.verse} open={open === 'verse'} onToggle={() => toggle('verse')}>
            <Photo name={versePhoto(verse)} radius={radius.md} style={styles.versePhoto} />
            <T variant="verse">{verseLines ? passageText(verseLines) : ' '}</T>
            <View style={styles.actions}>
              <PillButton icon="share" label="Share verse" iconOnly onPress={() => router.push({ pathname: '/share', params: { book: verse.book, chapter: verse.chapter, from: verse.from, to: verse.to ?? verse.from } })} />
              <PillButton icon="book" label="Full chapter" onPress={() => {
                actions.setLastRead(verse.book, verse.chapter);
                router.push('/bible');
              }} />
              <PillButton icon="chevronDown" label={version} trailing onPress={() => pick('Bible version', VERSIONS, actions.setVersion)} />
            </View>
          </Dropdown>

          <Dropdown step={2} emoji="🙏" title={prayer.title} detail={`${prayer.minutes} min · read by ${voice}${SOUND[background]}`} done={done.prayer} open={open === 'prayer'} onToggle={() => toggle('prayer')}>
            {prayer.body?.[0] ? <T variant="quote" color={colors.muted}>{prayer.body[0]}</T> : null}
            <View style={styles.actions}>
              <Button label={`Start · ${prayer.minutes} min`} icon="play" onPress={() => router.push(`/player/${prayer.id}`)} style={styles.grow} />
              <PillButton icon="chevronDown" label="Pick another" trailing onPress={choosePrayer} />
            </View>
          </Dropdown>

          <Dropdown step={3} emoji="💛" title="Give thanks" detail={thanks ? thanks.text : 'Write down one good thing from today'} done={done.thanks} open={open === 'thanks'} onToggle={() => toggle('thanks')} last>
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
                <Press
                  key={idea.label}
                  accessibilityRole="button"
                  hitSlop={space.sm}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setQuestion(idea.question);
                  }}
                  style={[styles.idea, question === idea.question && styles.ideaOn]}>
                  <T variant="caption" color={question === idea.question ? colors.onInk : colors.ink} style={styles.bold}>{idea.label}</T>
                </Press>
              ))}
            </View>
            <Button label={thanks ? 'Update' : 'Save'} variant="sage" disabled={!draft.trim()} onPress={saveThanks} />
          </Dropdown>
        </DropIn>

        <Animated.View layout={dropdownLayout} style={styles.stack}>
          <DropIn order={6}>
            <Breathe active={allDone && !streak.doneToday}>
              <Button
                label={streak.doneToday ? '🎉 Hallelujah! Done for today' : '🙌 Say Hallelujah'}
                variant={streak.doneToday ? 'ink' : 'sage'}
                onPress={sayHallelujah}
                glow={!streak.doneToday}
                accessibilityHint="Marks today as done and keeps your streak going"
              />
            </Breathe>
          </DropIn>
          <T variant="caption" color={colors.muted} center>{nudge(streak.doneToday, STEP_ORDER.length - doneCount)}</T>
          <RecapCard />
          <DropIn order={7}>
            <Press accessibilityRole="button" accessibilityLabel="Ask the Bible" accessibilityHint="Bring a question or a worry and get an answer built on scripture" onPress={() => router.push('/chat')}>
              <Photo name="bible" scrim="full" radius={radius.lg} style={styles.plan}>
                <T variant="label" color={colors.white}>Ask the Bible</T>
                <T variant="title" color={colors.white}>What is on your heart?</T>
                <View style={styles.askBox}>
                  <T variant="callout" color={colors.muted} style={styles.flex}>Ask a question or share a worry</T>
                  <View style={styles.askSend}><Icon name="send" size={size.iconSmall} color={colors.onInk} weight="semibold" /></View>
                </View>
              </Photo>
            </Press>
          </DropIn>

          <SectionHeader title="For later" />
          <DropIn order={7}>
            <Press accessibilityRole="button" accessibilityLabel={`${plan.title}, open plan`} onPress={() => router.push(`/plan/${plan.id}`)}>
              <Photo name={plan.photo} scrim="left" radius={radius.lg} style={styles.plan}>
                <T variant="label" color={colors.white}>{dayNumber ? `${plan.label} · Day ${dayNumber} of ${plan.days.length}` : plan.label}</T>
                <T variant="title" color={colors.white}>{plan.title}</T>
                <View style={styles.planFoot}>
                  <View style={styles.flex}><Progress value={planDone / plan.days.length} light /></View>
                  <T variant="caption" color={colors.white}>{planDone} of {plan.days.length} read</T>
                </View>
              </Photo>
            </Press>
          </DropIn>
          <DropIn order={8} style={styles.tiles}>
            <Tile photo="dusk" label={`Tonight · ${tonight.minutes} min`} title={tonight.title} icon="sparkle" onPress={() => router.push(`/player/${tonight.id}`)} />
            <Tile photo="nightLake" label="Can't sleep?" title="Bible stories for bed" icon="moon" onPress={() => router.push('/sleep')} />
          </DropIn>
          <DropIn order={9}>
            <Press accessibilityRole="button" onPress={() => router.push('/prayers/now')} style={styles.wall}>
              <View style={styles.wallIcon}><T style={styles.wallEmoji} accessible={false}>🕊️</T></View>
              <View style={styles.flex}>
                <T variant="headline">Need a prayer right now?</T>
                <T variant="sub" color={colors.muted}>One minute each, for hard moments and happy ones.</T>
              </View>
              <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
            </Press>
          </DropIn>
          <DropIn order={10}>
            <Press accessibilityRole="button" onPress={() => router.push('/pray')} style={styles.wall}>
              <View style={styles.wallIcon}><T style={styles.wallEmoji} accessible={false}>🤝</T></View>
              <View style={styles.flex}>
                <T variant="headline">Pray for someone today</T>
                <T variant="sub" color={colors.muted}>Requests from people all over. One tap says you prayed.</T>
              </View>
              <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
            </Press>
          </DropIn>
        </Animated.View>
      </View>
    </Animated.ScrollView>
    <Confetti fire={burst} from={BURST_FROM} />
    </View>
  );
}

function Tile({ photo, label, title, icon, onPress }: { photo: PhotoKey; label: string; title: string; icon: IconName; onPress: () => void }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={styles.flex}>
      <Photo name={photo} scrim="bottom" radius={radius.md} style={styles.tile}>
        <Icon name={icon} color={colors.white} size={size.icon} />
        <View>
          <T variant="label" color={colors.white}>{label}</T>
          <T variant="headline" color={colors.white}>{title}</T>
        </View>
      </Photo>
    </Press>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  bold: { fontFamily: fonts.sansSemibold },
  hero: { paddingHorizontal: space.xl, paddingBottom: space.huge, justifyContent: 'space-between', gap: space.lg },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: size.touch },
  heroBottom: { gap: space.md },
  heroLine: { maxWidth: size.verseCard + size.tileWidth },
  weekGlass: { marginTop: space.sm, padding: space.sm, borderRadius: radius.pill, backgroundColor: colors.glass },
  sheet: { marginTop: -space.xxl, paddingHorizontal: space.lg, gap: space.md },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: space.xs, gap: space.md },
  count: { flexDirection: 'row', alignItems: 'baseline' },
  allDone: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.sm, backgroundColor: colors.sageSoft },
  allDoneEmoji: { fontSize: size.iconLarge, lineHeight: size.iconLarge + space.sm },
  cardHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  versePhoto: { aspectRatio: 16 / 9 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  input: { minHeight: size.banner, borderRadius: radius.sm, backgroundColor: colors.cream, padding: space.md, fontFamily: fonts.sans, fontSize: size.icon, color: colors.ink, textAlignVertical: 'top' },
  ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  idea: { minHeight: size.chip - space.xs, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line },
  ideaOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  stack: { gap: space.md, marginTop: space.sm },
  plan: { minHeight: size.tileHeight, padding: space.xl, justifyContent: 'flex-end', gap: space.xs },
  askBox: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: size.touch, marginTop: space.sm, paddingLeft: space.lg, paddingRight: space.xs, paddingVertical: space.xs, borderRadius: radius.pill, backgroundColor: colors.card },
  askSend: { width: size.chip, height: size.chip, borderRadius: radius.pill, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  planFoot: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.sm },
  tiles: { flexDirection: 'row', gap: space.md },
  tile: { height: size.tileHeight, padding: space.lg, justifyContent: 'space-between' },
  wall: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.sageSoft },
  wallEmoji: { fontSize: size.icon, lineHeight: size.iconLarge },
  wallIcon: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
});
