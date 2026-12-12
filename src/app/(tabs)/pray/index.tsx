import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Chip, ChipRow, Empty, Screen, Segmented, SectionHeader } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { timeAgo, WALL_TOPICS } from '@/data/wall';
import { showMenu } from '@/lib/pick';
import { useWall } from '@/lib/useWall';
import { blockAuthor, deleteWallPost, reportPost, setPrayed, WallError, type WallPost } from '@/services/wall';
import { actions, useApp, type MyPrayer, type WallTopic } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

type Tab = 'wall' | 'mine';
const TABS = [
  { value: 'wall', label: 'Prayer Wall' },
  { value: 'mine', label: 'My prayers' },
] as const;

const STATUS_NOTE: Record<WallPost['status'], string> = {
  approved: '',
  pending: 'Waiting for review. Only you can see it.',
  hidden: 'Hidden after reports. Only you can see it.',
  rejected: 'Not shown on the wall. Only you can see it.',
};

const showError = (error: unknown) =>
  Alert.alert('Something went wrong', error instanceof WallError ? error.message : 'Check your connection and try again.');

type WallActions = { updatePost: (id: string, change: (post: WallPost) => WallPost) => void; removePost: (id: string) => void; refresh: () => Promise<void> };

function PostCard({ post, prayed, mine, wall }: { post: WallPost; prayed: boolean; mine: boolean; wall: WallActions }) {
  const waiting = post.status !== 'approved';

  const pray = async () => {
    const next = !prayed;
    if (next) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
      Alert.alert(done);
    } catch (error) {
      showError(error);
    }
  };

  const openMenu = () =>
    showMenu(undefined, [
      { label: 'Report', destructive: true, run: run(() => reportPost(post.id, 'Reported from the app'), 'Thanks for telling us. We hid this post and will review it.') },
      { label: `Block ${post.name === 'Anonymous' ? 'this person' : post.name}`, run: run(() => blockAuthor(post.id), 'You won\'t see posts from this person anymore.') },
    ]);

  const confirmDelete = () =>
    Alert.alert('Delete your request?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: run(() => deleteWallPost(post.id), 'Your request was deleted.') },
    ]);

  return (
    <Card>
      <View style={styles.postHead}>
        <View style={styles.avatar}>
          <T variant="sub" style={styles.semibold}>{post.name.charAt(0)}</T>
        </View>
        <View style={styles.flex}>
          <T variant="callout" style={styles.semibold}>{post.name}</T>
          <T variant="caption" color={colors.muted}>{post.topic} · {timeAgo(post.createdAt)}</T>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={mine ? 'Delete your request' : 'Report or block'}
          onPress={mine ? confirmDelete : openMenu}
          style={styles.more}>
          <Icon name={mine ? 'trash' : 'more'} color={colors.muted} size={mine ? size.iconSmall : size.icon} />
        </Pressable>
      </View>
      <T style={styles.postText}>{post.text}</T>
      {waiting ? (
        <View style={styles.pending}>
          <T variant="caption" color={colors.sageText}>{STATUS_NOTE[post.status]}</T>
        </View>
      ) : (
        <View style={styles.postFoot}>
          <T variant="caption" color={colors.muted}>{post.prayers} {post.prayers === 1 ? 'person' : 'people'} prayed</T>
          {mine ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: prayed }}
            accessibilityLabel={prayed ? 'You prayed. Tap to undo.' : `Pray for ${post.name}`}
            onPress={pray}
            style={[styles.prayBtn, prayed && styles.prayBtnOn]}>
            <Icon name={prayed ? 'check' : 'hands'} size={size.iconSmall} color={prayed ? colors.white : colors.ink} />
            <T variant="sub" color={prayed ? colors.white : colors.ink} style={styles.semibold}>{prayed ? 'Prayed' : 'I prayed'}</T>
          </Pressable>
          )}
        </View>
      )}
    </Card>
  );
}

function Wall({ wall, posts, loaded, error }: { wall: WallActions; posts: WallPost[]; loaded: boolean; error: string | null }) {
  const prayedFor = useApp((s) => s.prayedFor);
  const hidden = useApp((s) => s.hiddenPosts);
  const myPostIds = useApp((s) => s.myPostIds);
  const [topic, setTopic] = useState<WallTopic | null>(null);
  const visible = posts.filter((post) => !hidden.includes(post.id) && (!topic || post.topic === topic));

  return (
    <>
      <ChipRow scroll>
        <Chip label="All" selected={!topic} onPress={() => setTopic(null)} />
        {WALL_TOPICS.map((item) => (
          <Chip key={item} label={item} selected={topic === item} onPress={() => setTopic(item)} />
        ))}
      </ChipRow>
      {!loaded ? <ActivityIndicator color={colors.muted} style={styles.loading} /> : null}
      {loaded && error && posts.length === 0 ? (
        <Empty title="Couldn't load the wall" body={error}>
          <Button label="Try again" variant="outline" onPress={wall.refresh} />
        </Empty>
      ) : null}
      {loaded && !error && visible.length === 0 ? (
        <Empty title="No requests yet" body={topic ? 'Nothing in this topic yet. Be the first to share one.' : 'Be the first to share a prayer request.'}>
          <Button label="Share a request" variant="outline" onPress={() => router.push('/post')} />
        </Empty>
      ) : null}
      {visible.map((post) => (
        <PostCard key={post.id} post={post} prayed={prayedFor.includes(post.id)} mine={myPostIds.includes(post.id) || post.status !== 'approved'} wall={wall} />
      ))}
    </>
  );
}

function PrayerRow({ prayer }: { prayer: MyPrayer }) {
  const answer = () => {
    actions.answerPrayer(prayer.id);
    router.push({ pathname: '/celebrate', params: { kind: 'answered' } });
  };
  const remove = () =>
    Alert.alert('Delete this prayer?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => actions.removeMyPrayer(prayer.id) },
    ]);
  return (
    <Card style={styles.prayerRow}>
      <View style={styles.flex}>
        <T>{prayer.text}</T>
        <T variant="caption" color={colors.muted}>
          {prayer.answeredOn ? `Answered ${prayer.answeredOn}` : `Since ${prayer.createdAt.slice(0, prayer.createdAt.indexOf('T'))}`}
        </T>
      </View>
      {prayer.answeredOn ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Delete prayer" onPress={remove} style={styles.more}>
          <Icon name="trash" color={colors.muted} size={size.iconSmall} />
        </Pressable>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Mark as answered" onPress={answer} onLongPress={remove} style={styles.answerBtn}>
          <T variant="caption" color={colors.sageText} style={styles.semibold}>Answered</T>
        </Pressable>
      )}
    </Card>
  );
}

function Mine() {
  const prayers = useApp((s) => s.myPrayers);
  const [draft, setDraft] = useState('');
  const open = prayers.filter((prayer) => !prayer.answeredOn);
  const answered = prayers.filter((prayer) => prayer.answeredOn);

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    actions.addMyPrayer(text);
    setDraft('');
  };

  return (
    <>
      <Card style={styles.addRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="What do you want to pray about?"
          placeholderTextColor={colors.muted}
          style={styles.input}
          returnKeyType="done"
          onSubmitEditing={add}
          accessibilityLabel="New prayer"
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Add prayer" onPress={add} style={styles.addBtn}>
          <Icon name="plus" color={colors.white} size={size.iconSmall} />
        </Pressable>
      </Card>
      {open.length === 0 && answered.length === 0 ? (
        <Empty title="Your prayer list" body="Write down what's on your heart. Mark it answered when God comes through." />
      ) : null}
      {open.map((prayer) => <PrayerRow key={prayer.id} prayer={prayer} />)}
      {answered.length > 0 ? <SectionHeader title={`Answered · ${answered.length}`} /> : null}
      {answered.map((prayer) => <PrayerRow key={prayer.id} prayer={prayer} />)}
    </>
  );
}

export default function Pray() {
  const [tab, setTab] = useState<Tab>('wall');
  const { posts, loaded, error, refreshing, refresh, updatePost, removePost } = useWall();
  const wall: WallActions = { refresh, updatePost, removePost };
  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Share a prayer request" onPress={() => router.push('/post')} style={styles.headerBtn}>
              <Icon name="plus" />
            </Pressable>
          ),
        }}
      />
      <Screen refreshControl={tab === 'wall' ? <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.muted} /> : undefined}>
        <Segmented options={TABS} value={tab} onChange={setTab} />
        {tab === 'wall' ? <Wall wall={wall} posts={posts} loaded={loaded} error={error} /> : <Mine />}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  loading: { marginVertical: space.xxl },
  pending: { backgroundColor: colors.sageSoft, borderRadius: radius.sm, padding: space.md, marginTop: space.md },
  postHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  more: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center', marginRight: -space.md },
  postText: { marginTop: space.md },
  postFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.md },
  prayBtn: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: size.chip, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line },
  prayBtnOn: { backgroundColor: colors.sageText, borderColor: colors.sageText },
  prayerRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  answerBtn: { minHeight: size.chip, paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: colors.sageSoft, justifyContent: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm },
  input: { flex: 1, minHeight: size.touch, fontFamily: fonts.sans, fontSize: space.lg, color: colors.ink },
  addBtn: { width: size.touch - space.xs, height: size.touch - space.xs, borderRadius: radius.pill, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
