import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Progress, SectionHeader } from '@/components/Controls';
import { DropIn, DropWords } from '@/components/DropIn';
import { dropdownLayout } from '@/components/Dropdown';
import { Icon, type IconName } from '@/components/Icon';
import { Tick } from '@/components/Motion';
import { PillButton } from '@/components/PillButton';
import { RecapCard } from '@/components/RecapCard';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { SkyTint } from '@/components/Sky';
import { StepCard } from '@/components/StepCard';
import { StreakPill, WeekRow } from '@/components/Streak';
import { T } from '@/components/T';
import { VoiceFace } from '@/components/VoiceFace';
import { refLabel } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import { countDone, dayLabel, featuredPlan, planLength, progressKey, startsOn } from '@/data/plans';
import { eveningForDay, prayerForDay, prayersForDay, sessionById } from '@/data/prayers';
import { verseForDay } from '@/data/verses';
import { devotionalFor, devotionalPhoto, monthDay } from '@/lib/devotional';
import { dayOfYear, greeting, todayKey, shortDay } from '@/lib/dates';
import { pick, showMenu } from '@/lib/pick';
import { useStreak } from '@/lib/streak';
import { useGuideOpen } from '@/lib/useGuide';
import { useVoice } from '@/lib/voice';
import { useHasPlus } from '@/services/purchases';
import { actions, useApp, type Background, type BibleVersion, type DayStep } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

type Step = DayStep | 'thanks';

const TAB_BAR_SPACE = 96;
const MAX_THANKS = 280;
/** Keeps the "Pick a prayer" menu short enough to fit on a small phone. */
const MENU_PRAYERS = 8;
const VERSIONS: readonly BibleVersion[] = ['KJV', 'WEB'];
const NOON = 12;
const FIVE_PM = 17;
const MIDNIGHT = 24;
/** Longer verses use smaller words, so the other steps stay in view. */
const LONG_VERSE = 90;
/** The burst starts near the card, a bit under the middle of the screen. */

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
  const guideOpen = useGuideOpen();
  const devotional = devotionalFor(monthDay(today));

  const moment = MOMENTS.find((item) => now.getHours() < item.until) ?? MOMENTS[0]!;
  const versePhoto = moment.photos[dayOfYear(today) % moment.photos.length] ?? 'walk';
  const verse = verseForDay(today, topics);
  const { data: verseLines } = usePassage(version, verse);
  const verseText = verseLines ? passageText(verseLines) : ' ';
  const [prayerId, setPrayerId] = useState<string | null>(null);
  const prayer = (prayerId ? sessionById(prayerId) : undefined) ?? prayerForDay(today, topics, subscribed);
  const tonight = eveningForDay(today, topics, subscribed);
  const { plan, dayNumber } = featuredPlan();
  const planDone = countDone(plan, planDays[progressKey(plan.id)]);
  const planStart = startsOn(plan.id);
  const planNote = planStart ? `Starts ${shortDay(planStart, today)}` : dayNumber ? dayLabel(plan, dayNumber) : plan.label;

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

  /** Finishing the last step gives a tap on the phone, once, when it happens. */
  const wasAllDone = useRef(allDone);
  useEffect(() => {
    if (allDone && !wasAllDone.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    wasAllDone.current = allDone;
  }, [allDone]);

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
  const hello = `${displayName ? `${greeting(now)}, ${displayName}` : greeting(now)} ${moment.emoji}`;

  return (
    <View style={styles.screen}>
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + TAB_BAR_SPACE }}>
      <View style={styles.page}>
        <View style={styles.top}>
          <View style={styles.flex}>
            <DropIn><T variant="label" color={colors.muted}>{dateLabel}</T></DropIn>
            <DropWords text={hello} variant="title" order={1} />
          </View>
          <DropIn order={1}>
            <StreakPill streak={streak.current} onPress={() => router.push('/me')} />
          </DropIn>
        </View>
        <DropIn order={2}><WeekRow streak={streak} /></DropIn>
        <DropIn order={3} style={styles.progress}>
          <View style={styles.flex}><Progress value={doneCount / STEP_ORDER.length} /></View>
          <View style={styles.count}>
            <Tick variant="caption" color={allDone ? colors.sageText : colors.muted} style={styles.bold} value={doneCount} />
            <T variant="caption" color={allDone ? colors.sageText : colors.muted} style={styles.bold}> of {STEP_ORDER.length} done</T>
          </View>
        </DropIn>

        <DropIn order={4} style={styles.steps}>
          <StepCard
            photo={versePhoto}
            icon="book"
            label="Verse · 1 min"
            title={`${refLabel(verse)} · ${version}`}
            done={done.verse}
            open={open === 'verse'}
            onToggle={() => toggle('verse')}
            overlay={<SkyTint />}>
            <View style={styles.verse}>
              <T variant={verseText.length > LONG_VERSE ? 'verse' : 'title'} color={colors.white}>{verseText}</T>
            </View>
            <View style={styles.actions}>
              <PillButton icon="share" label="Share verse" iconOnly onPress={() => router.push({ pathname: '/share', params: { book: verse.book, chapter: verse.chapter, from: verse.from, to: verse.to ?? verse.from } })} />
              <PillButton icon="book" label="Full chapter" onPress={() => {
                actions.setLastRead(verse.book, verse.chapter);
                router.push('/bible');
              }} />
              <PillButton icon="chevronDown" label={version} trailing onPress={() => pick('Bible version', VERSIONS, actions.setVersion)} />
            </View>
          </StepCard>

          <StepCard photo={prayer.photo} icon="hands" label={`Prayer · ${prayer.minutes} min`} title={prayer.title} done={done.prayer} open={open === 'prayer'} onToggle={() => toggle('prayer')}>
            {prayer.body?.[0] ? <T variant="quote" color={colors.white}>{prayer.body[0]}</T> : null}
            <View style={styles.reader}>
              <VoiceFace voice={voice} width={size.face} />
              <T variant="sub" color={colors.white} style={styles.flex}>Read by {voice}{SOUND[background]}</T>
            </View>
            <View style={styles.actions}>
              <Button label={`Start · ${prayer.minutes} min`} icon="play" variant="white" onPress={() => router.push(`/player/${prayer.id}`)} style={styles.grow} />
              <PillButton icon="chevronDown" label="Pick another" trailing onPress={choosePrayer} />
            </View>
          </StepCard>

          <StepCard photo="window" icon="heart" label="Give thanks · 1 min" title={thanks ? thanks.text : 'One good thing from today'} done={done.thanks} open={open === 'thanks'} onToggle={() => toggle('thanks')}>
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
            <Button label={thanks ? 'Update' : 'Save'} variant="sage" disabled={!draft.trim()} onPress={saveThanks} />
          </StepCard>
        </DropIn>

        <Animated.View layout={dropdownLayout} style={styles.stack}>
          <DropIn order={6}>
            <Button
              label={streak.doneToday ? '🎉 Hallelujah! Done for today' : '🙌 Say Hallelujah'}
              variant={streak.doneToday ? 'ink' : 'sage'}
              onPress={sayHallelujah}
              accessibilityHint="Marks today as done and keeps your streak going"
            />
          </DropIn>
          <T variant="caption" color={colors.muted} center>{nudge(streak.doneToday, STEP_ORDER.length - doneCount)}</T>
          <RecapCard />

          {guideOpen ? (
            <DropIn order={7}>
              <Press accessibilityRole="button" onPress={() => router.push('/ask')} style={styles.wall}>
                <View style={styles.wallIcon}><T style={styles.wallEmoji} accessible={false}>💬</T></View>
                <View style={styles.flex}>
                  <T variant="headline">{"What's on your heart?"}</T>
                  <T variant="sub" color={colors.muted}>Ask about the Bible, or get help putting a prayer into words.</T>
                </View>
                <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
              </Press>
            </DropIn>
          ) : null}

          {devotional ? (
            <>
              <SectionHeader title="Today's devotional" action="Earlier" onAction={() => router.push('/devotional')} />
              <DropIn order={7}>
                <Press accessibilityRole="button" accessibilityLabel={`${devotional.title}, one minute read`} onPress={() => router.push(`/devotional/${today}`)}>
                  <Photo name={devotionalPhoto(today)} scrim="bottom" radius={radius.lg} style={styles.devotional}>
                    <T variant="label" color={colors.white}>1 min read</T>
                    <T variant="title" color={colors.white}>{devotional.title}</T>
                  </Photo>
                </Press>
              </DropIn>
            </>
          ) : null}

          <SectionHeader title="For later" />
          <DropIn order={7}>
            <Press accessibilityRole="button" accessibilityLabel={`${plan.title}, open plan`} onPress={() => router.push(`/plan/${plan.id}`)}>
              <Photo name={plan.photo} scrim="left" radius={radius.lg} style={styles.plan}>
                <T variant="label" color={colors.white}>{planNote}</T>
                <T variant="title" color={colors.white}>{plan.title}</T>
                <View style={styles.planFoot}>
                  <View style={styles.flex}><Progress value={planDone / planLength(plan)} light /></View>
                  <T variant="caption" color={colors.white}>{planDone} of {planLength(plan)} read</T>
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
    </ScrollView>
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
  reader: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  screen: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  bold: { fontFamily: fonts.sansSemibold },
  page: { paddingHorizontal: space.lg, gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  steps: { gap: space.sm },
  verse: { minHeight: size.verseMin, justifyContent: 'center' },
  count: { flexDirection: 'row', alignItems: 'baseline' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  input: { minHeight: size.banner, borderRadius: radius.sm, backgroundColor: colors.cream, padding: space.md, fontFamily: fonts.sans, fontSize: size.icon, color: colors.ink, textAlignVertical: 'top' },
  ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  idea: { minHeight: size.chip - space.xs, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: colors.cream },
  ideaOn: { backgroundColor: colors.ink },
  stack: { gap: space.md, marginTop: space.sm },
  plan: { minHeight: size.tileHeight, padding: space.xl, justifyContent: 'flex-end', gap: space.xs },
  devotional: { minHeight: size.verseCard, padding: space.lg, justifyContent: 'flex-end', gap: space.xxs },
  planFoot: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.sm },
  tiles: { flexDirection: 'row', gap: space.md },
  tile: { height: size.tileHeight, padding: space.lg, justifyContent: 'space-between' },
  wall: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.sageSoft },
  wallEmoji: { fontSize: size.icon, lineHeight: size.iconLarge },
  wallIcon: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
});
