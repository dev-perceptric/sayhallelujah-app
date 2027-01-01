import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View, type ColorValue } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { SectionHeader } from '@/components/Controls';
import { DropIn } from '@/components/DropIn';
import { dropdownLayout } from '@/components/Dropdown';
import { openExplore } from '@/components/ExploreMenu';
import { HolyDaySoonCard } from '@/components/HolyDays';
import { Icon, type IconName } from '@/components/Icon';
import { MediaCard } from '@/components/MediaCard';
import { Tick } from '@/components/Motion';
import { PillButton } from '@/components/PillButton';
import { RecapCard } from '@/components/RecapCard';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { SkyTint } from '@/components/Sky';
import { StepCard } from '@/components/StepCard';
import { StreakPill, WeekRow } from '@/components/Streak';
import { T } from '@/components/T';
import { BlessingInvite, LookBackCard, PlanCard, QuickLinks, TomorrowCard } from '@/components/TodayCards';
import { VoiceFace } from '@/components/VoiceFace';
import { refLabel } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import { plansForToday, progressKey } from '@/data/plans';
import { eveningForDay, prayerForDay, prayersForDay, sessionById, SLEEP_SESSIONS } from '@/data/prayers';
import { verseForDay } from '@/data/verses';
import { devotionalFor, devotionalPhoto, monthDay } from '@/lib/devotional';
import { dayOfYear, greeting, type DayKey } from '@/lib/dates';
import { pick, showMenu } from '@/lib/pick';
import { quizFor, scoreOf } from '@/lib/quiz';
import { useStreak } from '@/lib/streak';
import { useGuideOpen } from '@/lib/useGuide';
import { useClockHour, useToday } from '@/lib/useToday';
import { useVoice } from '@/lib/voice';
import { useHasPlus } from '@/services/purchases';
import { actions, useApp, type Background, type BibleVersion, type DayStep } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

type Step = DayStep | 'thanks';

/** One of the round buttons under the verse. */
type Shortcut = { icon: IconName; tint: ColorValue; label: string; hint: string; onPress: () => void };

const TAB_BAR_SPACE = 96;
const SLEEP_SHOWN = 6;
const MAX_THANKS = 280;
/** Keeps the "Pick a prayer" menu short enough to fit on a small phone. */
const MENU_PRAYERS = 8;
const VERSIONS: readonly BibleVersion[] = ['KJV', 'WEB'];
const NOON = 12;
const FIVE_PM = 17;
const MIDNIGHT = 24;
/** Longer verses use smaller words, so the other steps stay in view. */
const LONG_VERSE = 90;

/** The greeting changes with the time of day, and the verse gets a different photo each day. */
const MOMENTS: readonly { until: number; photos: readonly PhotoKey[]; emoji: string }[] = [
  {
    until: NOON,
    photos: ['walk', 'jesusShore', 'jesusWalk', 'crossHill', 'galileeTwo', 'jesusHill', 'mountainDawnTwo', 'churchCountryTwo', 'jesusWaterTwo', 'oliveTree', 'emptyTombTwo', 'riceTerraces', 'jesusPrayTwo', 'lilies', 'cherry'],
    emoji: '☀️',
  },
  {
    until: FIVE_PM,
    photos: ['pines', 'lionLamb', 'jesusFishermen', 'rainbow', 'churchLight', 'jesusBreadCrowd', 'vineyard', 'noahArk', 'waterfallTwo', 'jesusWalkTwo', 'dove', 'chapelSea', 'ruthWheat', 'lavender', 'eden'],
    emoji: '🌤️',
  },
  {
    until: MIDNIGHT,
    photos: ['dusk', 'jesusGardenTwo', 'bethlehem', 'desertStarsTwo', 'jesusFire', 'threeCrosses', 'lighthouse', 'jesusSupper', 'wiseMen', 'jesusDesert', 'chapelSnow', 'shepherdsNight', 'jesusStormTwo', 'desertDusk', 'jonahWhale'],
    emoji: '🌙',
  },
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
  if (doneToday) return 'You showed up today. That matters.';
  return `${left} left, or say it now. Showing up is what counts.`;
};

/** Starts fresh each morning, with the new day's verse open and an empty gratitude box. */
export default function Today() {
  const today = useToday();
  return <Day key={today} today={today} />;
}

function Day({ today }: { today: DayKey }) {
  const insets = useSafeAreaInsets();
  const hour = useClockHour();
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
  const quizAnswers = useApp((s) => s.quizDays[today]);
  const streak = useStreak();
  const guideOpen = useGuideOpen();
  const devotional = devotionalFor(monthDay(today));

  const moment = MOMENTS.find((item) => hour < item.until) ?? MOMENTS[0]!;
  const versePhoto = moment.photos[dayOfYear(today) % moment.photos.length] ?? 'walk';
  const verse = verseForDay(today, topics);
  const { data: verseLines } = usePassage(version, verse);
  const verseText = verseLines ? passageText(verseLines) : ' ';
  const [prayerId, setPrayerId] = useState<string | null>(null);
  const prayer = (prayerId ? sessionById(prayerId) : undefined) ?? prayerForDay(today, topics, subscribed);
  const tonight = eveningForDay(today, topics, subscribed);
  const plans = plansForToday(planDays);
  const evening = hour >= FIVE_PM;

  const done: Record<Step, boolean> = {
    verse: steps.verse === today,
    prayer: steps.prayer === today,
    thanks: Boolean(thanks),
  };
  const doneCount = STEP_ORDER.filter((step) => done[step]).length;
  const [open, setOpen] = useState<Step | null>(() => STEP_ORDER.find((step) => !done[step]) ?? null);
  const [draft, setDraft] = useState(thanks?.text ?? '');
  const [question, setQuestion] = useState(DEFAULT_QUESTION);
  const allDone = doneCount === STEP_ORDER.length;

  const sayHallelujah = useCallback(() => {
    if (streak.doneToday) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    actions.sayHallelujah();
    router.push('/celebrate');
  }, [streak.doneToday]);

  const prayed = done.prayer;
  const thanked = done.thanks;
  /** Finishing every step counts the day, so nobody loses a streak by missing the button. Waits until this screen is back in view. */
  useFocusEffect(
    useCallback(() => {
      if (allDone) sayHallelujah();
      // Coming back from the prayer opens the last step.
      if (prayed && !thanked) setOpen((current) => (current === 'prayer' ? 'thanks' : current));
    }, [allDone, sayHallelujah, prayed, thanked]),
  );

  const toggle = (step: Step) => {
    // The verse is open from the start, so closing it or moving on means it was read.
    if (open === 'verse' || step === 'verse') actions.markStep('verse');
    setOpen(open === step ? null : step);
  };

  const finishVerse = () => {
    Haptics.selectionAsync();
    actions.markStep('verse');
    setOpen(STEP_ORDER.find((step) => step !== 'verse' && !done[step]) ?? null);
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

  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const hello = `${displayName ? `${greeting(now)}, ${displayName}` : greeting(now)} ${moment.emoji}`;

  const quiz = quizFor(today);
  const shortcuts: readonly Shortcut[] = [
    guideOpen
      ? { icon: 'chat', tint: colors.hlYellow, label: 'Bible chat', hint: 'Chat with the Bible guide', onPress: () => router.push('/ask') }
      : { icon: 'heart', tint: colors.hlYellow, label: 'Pray now', hint: 'One-minute prayers', onPress: () => router.push('/prayers/now') },
    { icon: 'wind', tint: colors.hlGreen, label: 'Calm me', hint: 'Slow breathing with a verse', onPress: () => router.push('/calm') },
    { icon: 'quiz', tint: colors.hlPink, label: quizAnswers?.length === quiz.rows.length ? `${scoreOf(quizAnswers)} of ${quiz.rows.length}` : 'Quiz', hint: `Today's Bible quiz: ${quiz.title}`, onPress: () => router.push('/quiz') },
    { icon: 'grid', tint: colors.peach, label: 'Explore', hint: 'Everything in the app', onPress: openExplore },
  ];
  const tonightRow = (
    <>
      <SectionHeader title={evening ? 'Wind down' : 'For tonight'} action="See all" onAction={() => router.push('/sleep')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.row}>
        {[tonight, ...SLEEP_SESSIONS.filter((session) => session.id !== tonight.id).slice(0, SLEEP_SHOWN)].map((session) => {
          const locked = session.premium && !subscribed;
          return <MediaCard key={session.id} title={session.title} detail={`${session.minutes} min`} photo={session.photo} locked={locked} onPress={() => router.push(locked ? '/paywall' : `/player/${session.id}`)} />;
        })}
      </ScrollView>
    </>
  );

  return (
    <View style={styles.screen}>
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + TAB_BAR_SPACE }}>
      <View style={styles.page}>
        <DropIn style={styles.top}>
          <View style={styles.flex}>
            <T variant="sub" color={colors.muted}>{dateLabel}</T>
            <T variant="title" accessibilityRole="header">{hello}</T>
          </View>
          <StreakPill streak={streak.current} onPress={() => router.push('/me')} />
        </DropIn>
        <DropIn order={1}><WeekRow streak={streak} /></DropIn>

        <DropIn order={2}>
          <Photo name={versePhoto} scrim="verse" radius={radius.lg} overlay={<SkyTint />} style={styles.hero}>
            <View style={styles.heroTop}>
              <T variant="label" color={colors.white}>Verse of the day</T>
              {done.verse ? <View style={styles.read} accessible accessibilityLabel="Read"><Icon name="check" size={size.iconSmall} color={colors.night} weight="semibold" /></View> : null}
            </View>
            <View style={styles.verse}>
              <T variant={verseText.length > LONG_VERSE ? 'title3' : 'largeTitle'} color={colors.white}>{verseText}</T>
              <T variant="callout" color={colors.white}>{refLabel(verse)}</T>
            </View>
            <View style={styles.actions}>
              {done.verse ? null : <Button label="Amen" icon="check" variant="white" onPress={finishVerse} style={styles.grow} />}
              <PillButton icon="share" label="Share verse" iconOnly onPress={() => router.push({ pathname: '/share', params: { book: verse.book, chapter: verse.chapter, from: verse.from, to: verse.to ?? verse.from } })} />
              <PillButton icon="book" label="Full chapter" iconOnly={!done.verse} onPress={() => {
                actions.markStep('verse');
                actions.setLastRead(verse.book, verse.chapter);
                router.push('/bible');
              }} />
              <PillButton icon="chevronDown" label={version} trailing onPress={() => pick('Bible version', VERSIONS, actions.setVersion)} />
            </View>
          </Photo>
        </DropIn>

        <DropIn order={3} style={styles.shortcuts}>
          {shortcuts.map((shortcut) => (
            <Press key={shortcut.hint} accessibilityRole="button" accessibilityLabel={shortcut.label} accessibilityHint={shortcut.hint} onPress={shortcut.onPress} style={styles.shortcut}>
              <View style={[styles.shortcutIcon, { backgroundColor: shortcut.tint }]}><Icon name={shortcut.icon} size={size.iconLarge} /></View>
              <T variant="sub" center style={styles.bold}>{shortcut.label}</T>
            </Press>
          ))}
        </DropIn>

        <DropIn order={4} style={styles.steps}>
          <View style={styles.stepsHead}>
            <T variant="title3" accessibilityRole="header">Your day</T>
            <View style={styles.count}>
              <Tick variant="sub" color={colors.accentText} style={styles.bold} value={doneCount} />
              <T variant="sub" color={colors.accentText} style={styles.bold}> of {STEP_ORDER.length} done</T>
            </View>
          </View>
          <StepCard photo={prayer.photo} icon="hands" label={`Prayer · ${prayer.minutes} min`} title={prayer.title} done={done.prayer} open={open === 'prayer'} onToggle={() => toggle('prayer')}>
            {prayer.body?.[0] ? <T variant="quote">{prayer.body[0]}</T> : null}
            <View style={styles.reader}>
              <VoiceFace voice={voice} width={size.face} />
              <T variant="sub" color={colors.muted} style={styles.flex}>Read by {voice}{SOUND[background]}</T>
            </View>
            <View style={styles.actions}>
              <Button label={`Start · ${prayer.minutes} min`} icon="play" variant="accent" onPress={() => router.push(`/player/${prayer.id}`)} style={styles.grow} />
              <PillButton icon="chevronDown" label="Pick another" trailing onPress={choosePrayer} />
            </View>
          </StepCard>

          <StepCard last photo="window" icon="heart" label="Give thanks · 1 min" title={thanks ? thanks.text : 'One good thing from today'} done={done.thanks} open={open === 'thanks'} onToggle={() => toggle('thanks')}>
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
                  onPress={() => {
                    Haptics.selectionAsync();
                    setQuestion(idea.question);
                  }}
                  style={[styles.idea, question === idea.question && styles.ideaOn]}>
                  <T variant="caption" color={question === idea.question ? colors.onInk : colors.ink} style={styles.bold}>{idea.label}</T>
                </Press>
              ))}
            </View>
            <Button label={thanks ? 'Update' : 'Save'} variant="accent" disabled={!draft.trim()} onPress={saveThanks} />
          </StepCard>
        </DropIn>

        <Animated.View layout={dropdownLayout} style={styles.stack}>
          <DropIn order={6}>
            <Button
              label={streak.doneToday ? 'Hallelujah! Done for today' : 'Say Hallelujah'}
              variant={streak.doneToday ? 'ink' : 'accent'}
              onPress={sayHallelujah}
              accessibilityHint="Marks today as done and keeps your streak going"
            />
          </DropIn>
          <T variant="caption" color={colors.muted} center>{nudge(streak.doneToday, STEP_ORDER.length - doneCount)}</T>
          {streak.doneToday ? <DropIn order={1}><TomorrowCard today={today} /></DropIn> : null}
          <HolyDaySoonCard today={today} />
          <RecapCard />
          <LookBackCard today={today} />

          {evening ? tonightRow : null}
          {devotional ? (
            <>
              <SectionHeader title="Today's devotional" action="Earlier" onAction={() => router.push('/devotional')} />
              <Press accessibilityRole="button" accessibilityLabel={`${devotional.title}, one minute read`} onPress={() => router.push(`/devotional/${today}`)}>
                <Photo name={devotionalPhoto(today)} scrim="bottom" radius={radius.lg} style={styles.devotional}>
                  <T variant="label" color={colors.white}>1 min read</T>
                  <T variant="title" color={colors.white}>{devotional.title}</T>
                </Photo>
              </Press>
            </>
          ) : null}

          <SectionHeader title={plans.some((plan) => planDays[progressKey(plan.id)]?.length) ? 'Keep going' : 'Start a plan'} action="All plans" onAction={() => router.push('/plans')} />
          {plans.map((plan) => <PlanCard key={plan.id} plan={plan} today={today} />)}
          {evening ? null : tonightRow}

          <BlessingInvite />
          <QuickLinks
            links={[
              { icon: 'heart', title: 'Need a prayer right now?', detail: 'One minute each, for hard moments and happy ones.', onPress: () => router.push('/prayers/now') },
              { icon: 'people', title: 'Pray for someone today', detail: 'One tap tells them you prayed.', onPress: () => router.push('/pray') },
            ]}
          />
        </Animated.View>
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  reader: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  screen: { flex: 1, backgroundColor: colors.page },
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  bold: { fontFamily: fonts.sansSemibold },
  page: { paddingHorizontal: space.lg, gap: space.lg },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, justifyContent: 'space-between' },
  hero: { minHeight: size.verseHero, padding: space.lg, justifyContent: 'space-between', gap: space.lg },
  heroTop: { minHeight: size.iconLarge, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  read: { width: size.iconLarge, height: size.iconLarge, borderRadius: radius.pill, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  verse: { flexGrow: 1, justifyContent: 'flex-end', gap: space.sm },
  shortcuts: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.sm },
  shortcut: { flex: 1, alignItems: 'center', gap: space.sm },
  shortcutIcon: { width: size.thumb, height: size.thumb, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  steps: { gap: space.md, marginTop: space.md },
  stepsHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
  row: { gap: space.md, paddingHorizontal: space.lg },
  count: { flexDirection: 'row', alignItems: 'baseline' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  input: { minHeight: size.banner, borderRadius: radius.sm, backgroundColor: colors.page, padding: space.md, fontFamily: fonts.sans, fontSize: size.icon, color: colors.ink, textAlignVertical: 'top' },
  ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  idea: { minHeight: size.chip - space.xs, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: colors.page },
  ideaOn: { backgroundColor: colors.ink },
  stack: { gap: space.md, marginTop: space.sm },
  devotional: { minHeight: size.hero, padding: space.lg, justifyContent: 'flex-end', gap: space.xxs },
});
