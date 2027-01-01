import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { showToast } from '@/lib/toast';
import { ExplorePill } from '@/components/ExploreMenu';
import { CirclesList } from '@/components/CirclesList';
import { Segmented } from '@/components/Controls';
import { DropIn, DropWords } from '@/components/DropIn';
import { Chevron, dropdownLayout, revealIn, revealOut } from '@/components/Dropdown';
import { Icon } from '@/components/Icon';
import { FloatUp, PILL_RING_GROW, PulseRing, Tick } from '@/components/Motion';
import { Photo } from '@/components/Photo';
import { PillButton } from '@/components/PillButton';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { timeAgo, WALL_TOPICS } from '@/data/wall';
import { fromKey } from '@/lib/dates';
import { pick, showMenu } from '@/lib/pick';
import { useIsModerator } from '@/lib/useModerator';
import { useCircles } from '@/lib/useCircles';
import { useWall } from '@/lib/useWall';
import { blockAuthor, deleteWallPost, markAnswered, moderatePost, reportPost, setPrayed, WallError, type WallPost } from '@/services/wall';
import { actions, useApp, type MyPrayer, type WallTopic } from '@/store/app';
import { alpha, colors, fonts, radius, size, space } from '@/theme';

type Tab = 'wall' | 'circles' | 'mine';
const TABS = [
  { value: 'wall', label: 'Wall' },
  { value: 'circles', label: 'Circles' },
  { value: 'mine', label: 'My prayers' },
] as const;

const HERO_HEIGHT = 290;
const TAB_BAR_SPACE = 96;
const PREVIEW_LINES = 4;
const COLLAPSED_LINES = 2;
/** Requests longer than this get a "Read more" toggle. */
const LONG_POST = 180;
/** Cards after this many appear together, so a long list doesn't trickle in. */
const MAX_STAGGER = 4;
const FIRST_CARD_ORDER = 6;
const ALL_TOPICS = 'All topics';
const TOPIC_CHOICES: readonly string[] = [ALL_TOPICS, ...WALL_TOPICS];

const STATUS_NOTE: Record<WallPost['status'], string> = {
  approved: '',
  pending: 'We read every request before it goes up. Only you can see this for now.',
  hidden: 'Hidden after reports. Only you can see it.',
  rejected: "This one didn't go on the wall. Only you can see it.",
};

/** Reasons people can give when reporting a post. The danger reason also shows crisis numbers right away. */
const REPORT_REASONS = ['Spam or selling', 'Hurtful or hateful', 'Not a prayer request', 'Someone may be in danger'] as const;
const DANGER = REPORT_REASONS[3];
const CRISIS_NOTE = 'If someone is in danger right now, call 911. In the US you can also call or text 988, the Suicide & Crisis Lifeline, any time.';

const showError = (error: unknown) =>
  Alert.alert('Something went wrong', error instanceof WallError ? error.message : 'Check your connection and try again.');

const shortDate = (date: Date): string => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

const wallSummary = (posts: readonly WallPost[]): string => {
  const live = posts.filter((post) => post.status === 'approved');
  if (live.length === 0) return 'Ask for prayer, or be the first to pray for someone.';
  const prayers = live.reduce((total, post) => total + post.prayers, 0);
  return `${plural(live.length, 'request', 'requests')} on the wall · ${plural(prayers, 'prayer', 'prayers')} said`;
};

const prayerDate = (prayer: MyPrayer): string => {
  if (prayer.answeredOn) return `Answered ${shortDate(fromKey(prayer.answeredOn))}`;
  return `Praying since ${shortDate(new Date(prayer.createdAt))}`;
};

type WallActions = { updatePost: (id: string, change: (post: WallPost) => WallPost) => void; removePost: (id: string) => void; refresh: () => Promise<void> };

/* ---------- Prayer Wall ---------- */

function PostCard({ post, prayed, mine, wall, moderator }: { post: WallPost; prayed: boolean; mine: boolean; wall: WallActions; moderator: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [floats, setFloats] = useState(0);
  const waiting = post.status !== 'approved';
  const long = post.text.length > LONG_POST;

  const pray = async () => {
    const next = !prayed;
    if (next) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setFloats((count) => count + 1);
    }
    actions.setPrayed(post.id, next);
    wall.updatePost(post.id, (current) => ({ ...current, prayers: Math.max(0, current.prayers + (next ? 1 : -1)) }));
    try {
      await setPrayed(post.id, next);
    } catch (error) {
      actions.setPrayed(post.id, !next);
      wall.updatePost(post.id, (current) => ({ ...current, prayers: Math.max(0, current.prayers + (next ? -1 : 1)) }));
      showError(error);
    }
  };

  const run = (task: () => Promise<void>, done: string) => async () => {
    try {
      await task();
      wall.removePost(post.id);
      showToast(done, { icon: 'check' });
    } catch (error) {
      showError(error);
    }
  };

  const report = (reason: string) => {
    run(() => reportPost(post.id, reason), 'Thanks. We hid it and will take a look.')();
    if (reason === DANGER) Alert.alert('Get help now', CRISIS_NOTE);
  };

  const hideForMe = () => {
    actions.hidePost(post.id);
    wall.removePost(post.id);
    showToast('Post hidden', {
      icon: 'close',
      action: {
        label: 'Undo',
        run: () => {
          actions.unhidePost(post.id);
          wall.refresh();
        },
      },
    });
  };

  const openMenu = () =>
    showMenu(undefined, [
      { label: 'Hide this post', run: hideForMe },
      { label: 'Report…', destructive: true, run: () => pick('Why are you reporting this?', REPORT_REASONS, report) },
      { label: `Block ${post.name === 'Anonymous' ? 'this person' : post.name}`, run: run(() => blockAuthor(post.id), "You won't see posts from this person anymore.") },
      ...(moderator ? [{ label: 'Hide for everyone (moderator)', destructive: true, run: run(() => moderatePost(post.id, 'hidden'), 'Hidden from the wall.') }] : []),
    ]);

  const saveAnswer = async (note: string) => {
    try {
      await markAnswered(post.id, note);
      wall.updatePost(post.id, (current) => ({ ...current, answeredAt: new Date().toISOString(), answerNote: note.trim() || null }));
      router.push({ pathname: '/celebrate', params: { kind: 'answered' } });
    } catch (error) {
      showError(error);
    }
  };

  const answer = () => {
    if (Platform.OS !== 'ios') {
      saveAnswer('');
      return;
    }
    Alert.prompt(
      'God answered this 🙌',
      'Add a short thank-you for everyone who prayed. They will get a note.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Share', onPress: (note?: string) => saveAnswer(note ?? '') },
      ],
      'plain-text',
    );
  };

  const confirmDelete = () =>
    Alert.alert('Delete your request?', 'It comes off the wall for everyone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: run(() => deleteWallPost(post.id), 'Your request was deleted.') },
    ]);

  const openMyMenu = () =>
    showMenu(undefined, [
      ...(post.status === 'approved' && !post.answeredAt ? [{ label: '🙌 God answered this', run: answer }] : []),
      { label: 'Delete', destructive: true, run: confirmDelete },
    ]);

  return (
    <Animated.View layout={dropdownLayout} style={styles.post}>
      <View style={styles.postHead}>
        <View style={styles.avatar}>
          <T variant="sub" style={styles.semibold}>{post.name.charAt(0)}</T>
        </View>
        <View style={styles.flex}>
          <T variant="callout" style={styles.semibold}>{post.name}</T>
          <T variant="caption" color={colors.muted}>{post.topic} · {timeAgo(post.createdAt)}</T>
        </View>
        <Press
          accessibilityRole="button"
          accessibilityLabel={mine ? 'Options for your request' : 'Hide, report or block'}
          onPress={mine ? openMyMenu : openMenu}
          style={styles.more}>
          <Icon name="more" color={colors.muted} size={size.icon} />
        </Press>
      </View>

      <T variant="quote" numberOfLines={expanded || !long ? undefined : PREVIEW_LINES}>{post.text}</T>
      {long ? (
        <Press accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded((value) => !value)} hitSlop={space.sm} style={styles.readMore}>
          <T variant="sub" color={colors.accentText} style={styles.semibold}>{expanded ? 'Show less' : 'Read more'}</T>
          <Chevron open={expanded} color={colors.accentText} />
        </Press>
      ) : null}

      {post.answeredAt ? (
        <View style={styles.answeredNote}>
          <T variant="sub" color={colors.accentText} style={styles.semibold}>🙌 God answered this</T>
          {post.answerNote ? <T variant="callout">{post.answerNote}</T> : null}
        </View>
      ) : null}

      {waiting ? (
        <View style={styles.pending}>
          <Icon name="lock" size={size.iconSmall} color={colors.accentText} />
          <T variant="caption" color={colors.accentText} style={styles.flex}>{STATUS_NOTE[post.status]}</T>
        </View>
      ) : (
        <View style={styles.postFoot}>
          <Tick variant="caption" color={colors.muted} value={`${plural(post.prayers, 'person', 'people')} prayed`} />
          {mine ? null : (
            <View>
              <PulseRing trigger={prayed} color={colors.accentText} grow={PILL_RING_GROW} />
              <Press
                accessibilityRole="button"
                accessibilityState={{ selected: prayed }}
                accessibilityLabel={prayed ? 'You prayed. Tap to undo.' : `Pray for ${post.name}`}
                onPress={pray}
                style={[styles.prayBtn, prayed && styles.prayBtnOn]}>
                <Icon name={prayed ? 'check' : 'hands'} size={size.iconSmall} color={prayed ? colors.onInk : colors.ink} />
                <T variant="sub" color={prayed ? colors.onInk : colors.ink} style={styles.semibold}>{prayed ? '🙏 Prayed' : 'I prayed'}</T>
              </Press>
              <FloatUp trigger={floats} emoji="🙏" />
            </View>
          )}
        </View>
      )}
    </Animated.View>
  );
}

function Quiet({ topic }: { topic: string | null }) {
  return (
    <DropIn order={FIRST_CARD_ORDER} style={styles.quiet}>
      <View style={styles.quietIcon}><Icon name="hands" color={colors.accentText} size={size.iconLarge} /></View>
      <T variant="title" center>{topic ? `Nothing about ${topic.toLowerCase()} yet` : 'The wall is quiet right now 🕊️'}</T>
      <T variant="sub" color={colors.muted} center>
        Requests show up here after a quick read from our team. Share what you need prayer for, and people will pray with you.
      </T>
      <Button label="Ask for prayer" icon="plus" onPress={() => router.push('/post')} style={styles.quietBtn} />
    </DropIn>
  );
}

function Wall({ wall, posts, loaded, error }: { wall: WallActions; posts: WallPost[]; loaded: boolean; error: string | null }) {
  const prayedFor = useApp((s) => s.prayedFor);
  const hidden = useApp((s) => s.hiddenPosts);
  const myPostIds = useApp((s) => s.myPostIds);
  const moderator = useIsModerator();
  const [topic, setTopic] = useState<WallTopic | null>(null);
  const visible = posts.filter((post) => !hidden.includes(post.id) && (!topic || post.topic === topic));

  const chooseTopic = () =>
    pick('Show requests about', TOPIC_CHOICES, (choice) => setTopic(WALL_TOPICS.find((item) => item === choice) ?? null));

  return (
    <>
      <DropIn order={FIRST_CARD_ORDER - 1} style={styles.toolbar}>
        <PillButton icon="chevronDown" label={topic ?? ALL_TOPICS} trailing onWhite onPress={chooseTopic} />
        <PillButton icon="plus" label="Ask for prayer" onWhite onPress={() => router.push('/post')} />
      </DropIn>
      {!loaded ? <ActivityIndicator color={colors.muted} style={styles.loading} /> : null}
      {loaded && error && posts.length === 0 ? (
        <View style={styles.quiet}>
          <T variant="title" center>{"Couldn't load the wall"}</T>
          <T variant="sub" color={colors.muted} center>{error}</T>
          <Button label="Try again" variant="outline" onPress={wall.refresh} style={styles.quietBtn} />
        </View>
      ) : null}
      {loaded && !error && visible.length === 0 ? <Quiet topic={topic} /> : null}
      {visible.map((post, index) => (
        <DropIn key={post.id} order={FIRST_CARD_ORDER + Math.min(index, MAX_STAGGER)}>
          <PostCard post={post} prayed={prayedFor.includes(post.id)} mine={myPostIds.includes(post.id) || post.status !== 'approved'} wall={wall} moderator={moderator} />
        </DropIn>
      ))}
    </>
  );
}

/* ---------- My prayers ---------- */

function PrayerRow({ prayer, open, onToggle }: { prayer: MyPrayer; open: boolean; onToggle: () => void }) {
  const answered = Boolean(prayer.answeredOn);
  const when = prayerDate(prayer);

  const answer = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    actions.answerPrayer(prayer.id);
    router.push({ pathname: '/celebrate', params: { kind: 'answered' } });
  };
  const remove = () =>
    Alert.alert('Delete this prayer?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => actions.removeMyPrayer(prayer.id) },
    ]);

  return (
    <Animated.View layout={dropdownLayout} style={styles.prayer}>
      <Press accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${prayer.text}. ${when}`} onPress={onToggle} style={styles.prayerHead}>
        <View style={[styles.dot, answered && styles.dotDone]}>
          {answered ? <Icon name="check" size={size.iconSmall} color={colors.white} weight="semibold" /> : null}
        </View>
        <View style={styles.flex}>
          <T variant="body" numberOfLines={open ? undefined : COLLAPSED_LINES}>{prayer.text}</T>
          <T variant="caption" color={colors.muted}>{when}</T>
        </View>
        <Chevron open={open} />
      </Press>
      {open ? (
        <Animated.View entering={revealIn} exiting={revealOut} style={styles.prayerActions}>
          {answered ? null : <PillButton icon="sparkle" label="🙌 God answered this" onPress={answer} />}
          <PillButton icon="trash" label="Delete" onPress={remove} />
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

function Mine() {
  const prayers = useApp((s) => s.myPrayers);
  const [draft, setDraft] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAnswered, setShowAnswered] = useState(false);
  const waiting = prayers.filter((prayer) => !prayer.answeredOn);
  const answered = prayers.filter((prayer) => prayer.answeredOn);

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    actions.addMyPrayer(text);
    setDraft('');
  };

  const toggle = (id: string) => setOpenId((current) => (current === id ? null : id));

  return (
    <>
      <DropIn order={FIRST_CARD_ORDER - 1} style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="What's on your heart? 💭"
          placeholderTextColor={colors.muted}
          style={styles.input}
          returnKeyType="done"
          onSubmitEditing={add}
          accessibilityLabel="New prayer"
        />
        <Press haptic accessibilityRole="button" accessibilityLabel="Add prayer" onPress={add} disabled={!draft.trim()} style={[styles.addBtn, !draft.trim() && styles.addOff]}>
          <Icon name="plus" color={colors.onInk} size={size.iconSmall} />
        </Press>
      </DropIn>
      <T variant="caption" color={colors.muted} style={styles.hint}>Only you can see this list. Tap a prayer when God answers it.</T>

      {prayers.length === 0 ? (
        <DropIn order={FIRST_CARD_ORDER} style={styles.quiet}>
          <View style={styles.quietIcon}><Icon name="pencil" color={colors.accentText} size={size.iconLarge} /></View>
          <T variant="title" center>Start your prayer list</T>
          <T variant="sub" color={colors.muted} center>
            Write down the people and things you are praying for. When God comes through, mark it answered and look back on it later.
          </T>
        </DropIn>
      ) : null}

      {waiting.map((prayer, index) => (
        <DropIn key={prayer.id} order={FIRST_CARD_ORDER + Math.min(index, MAX_STAGGER)}>
          <PrayerRow prayer={prayer} open={openId === prayer.id} onToggle={() => toggle(prayer.id)} />
        </DropIn>
      ))}

      {answered.length > 0 ? (
        <Animated.View layout={dropdownLayout}>
          <Press accessibilityRole="button" accessibilityState={{ expanded: showAnswered }} onPress={() => setShowAnswered((value) => !value)} style={styles.answeredHead}>
            <Icon name="sparkle" size={size.iconSmall} color={colors.accentText} />
            <T variant="headline" style={styles.flex}>🙌 Answered prayers · {answered.length}</T>
            <Chevron open={showAnswered} />
          </Press>
        </Animated.View>
      ) : null}
      {showAnswered
        ? answered.map((prayer) => (
          <Animated.View key={prayer.id} entering={revealIn} exiting={revealOut}>
            <PrayerRow prayer={prayer} open={openId === prayer.id} onToggle={() => toggle(prayer.id)} />
          </Animated.View>
        ))
        : null}
    </>
  );
}

/* ---------- Screen ---------- */

export default function Pray() {
  const insets = useSafeAreaInsets();
  const { show, at } = useLocalSearchParams<{ show?: Tab; at?: string }>();
  const [tab, setTab] = useState<Tab>(show ?? 'wall');
  // The Explore menu opens one part of this tab, even when the tab is already on screen.
  const [openedAt, setOpenedAt] = useState(at);
  if (at !== openedAt) {
    setOpenedAt(at);
    if (show) setTab(show);
  }
  const { posts, loaded, error, refreshing, refresh, updatePost, removePost } = useWall();
  const wall: WallActions = { refresh, updatePost, removePost };
  const prayedCount = useApp((s) => s.prayedFor.length);
  const listCount = useApp((s) => s.myPrayers.filter((prayer) => !prayer.answeredOn).length);
  const circles = useCircles(tab === 'circles');

  const subtitles: Record<Tab, string> = {
    wall: wallSummary(posts),
    circles: circles.circles.length ? `You pray with ${plural(circles.circles.length, 'circle', 'circles')}` : 'Private prayer groups for your people',
    mine: `${plural(listCount, 'prayer', 'prayers')} on your list · you prayed for ${plural(prayedCount, 'person', 'people')}`,
  };
  const subtitle = subtitles[tab];
  const onRefresh = () => (tab === 'circles' ? circles.reload() : refresh());

  // The refresh control stays on for both tabs. Adding or removing it rebuilds the whole scroll view and replays every animation.
  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}
      keyboardDismissMode="interactive"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.white} progressViewOffset={insets.top} />}>
      <Photo name="prayWindow" scrim="hero" drift style={[styles.hero, { height: HERO_HEIGHT + insets.top, paddingTop: insets.top + space.sm }]}>
        <View style={styles.heroTop}>
          <DropIn>
            <ExplorePill onWhite />
          </DropIn>
          <DropIn order={1}>
            <Press haptic accessibilityRole="button" accessibilityLabel="Ask for prayer" onPress={() => router.push('/post')} style={styles.glassBtn}>
              <Icon name="plus" color={colors.white} />
            </Press>
          </DropIn>
        </View>
        <View style={styles.heroBottom}>
          <DropWords text="Pray for each other 🙏" variant="display" color={colors.white} order={1} />
          <DropIn order={4}>
            <T variant="callout" color={colors.white} style={styles.heroLine}>{subtitle}</T>
          </DropIn>
        </View>
      </Photo>

      <View style={styles.sheet}>
        <DropIn order={4}>
          <Segmented options={TABS} value={tab} onChange={setTab} />
        </DropIn>
        {tab === 'wall' ? <Wall wall={wall} posts={posts} loaded={loaded} error={error} /> : null}
        {tab === 'circles' ? <CirclesList circles={circles.circles} loaded={circles.loaded} error={circles.error} onRetry={circles.reload} /> : null}
        {tab === 'mine' ? <Mine /> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
  hero: { paddingHorizontal: space.xl, paddingBottom: space.huge, justifyContent: 'space-between' },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: size.touch },
  heroBottom: { gap: space.sm },
  heroLine: { opacity: alpha.soft },
  glassBtn: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.glass, alignItems: 'center', justifyContent: 'center' },
  sheet: { marginTop: -space.xxl, paddingTop: space.lg, paddingHorizontal: space.lg, gap: space.md, backgroundColor: colors.page, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  loading: { marginVertical: space.xxl },
  post: { backgroundColor: colors.card, borderRadius: radius.md, padding: space.lg, gap: space.md },
  postHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  more: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center', marginRight: -space.md },
  readMore: { flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start' },
  pending: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.accentSoft, borderRadius: radius.sm, padding: space.md },
  postFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  prayBtn: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: size.chip, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line },
  prayBtnOn: { backgroundColor: colors.accentText, borderColor: colors.accentText },
  quiet: { alignItems: 'center', gap: space.sm, paddingVertical: space.xxl, paddingHorizontal: space.lg, backgroundColor: colors.card, borderRadius: radius.lg },
  quietIcon: { width: size.thumb, height: size.thumb, borderRadius: radius.pill, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  quietBtn: { alignSelf: 'stretch', marginTop: space.sm },
  composer: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.card, borderRadius: radius.md, paddingLeft: space.lg, paddingRight: space.sm, paddingVertical: space.sm },
  input: { flex: 1, minHeight: size.touch, fontFamily: fonts.sans, fontSize: size.icon, color: colors.ink },
  addBtn: { width: size.touch - space.xs, height: size.touch - space.xs, borderRadius: radius.pill, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  addOff: { opacity: alpha.faint },
  hint: { marginHorizontal: space.xs },
  prayer: { backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: space.lg, overflow: 'hidden' },
  prayerHead: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.lg },
  prayerActions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingBottom: space.lg, paddingLeft: size.icon + space.md },
  dot: { width: size.icon, height: size.icon, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  answeredNote: { gap: space.xxs, padding: space.md, borderRadius: radius.sm, backgroundColor: colors.peach },
  answeredHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: size.touch, marginTop: space.sm, paddingHorizontal: space.xs },
});
