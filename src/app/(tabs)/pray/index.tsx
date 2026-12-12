import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ActionSheetIOS, Alert, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Chip, ChipRow, Empty, Screen, Segmented, SectionHeader } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { SAMPLE_POSTS, timeAgo, WALL_TOPICS } from '@/data/wall';
import { actions, useApp, type MyPrayer, type WallPost, type WallTopic } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

type Tab = 'wall' | 'mine';
const TABS = [
  { value: 'wall', label: 'Prayer Wall' },
  { value: 'mine', label: 'My prayers' },
] as const;

const REPORT = 'Report';
const HIDE = 'Hide this post';
const SHEET_OPTIONS = [REPORT, HIDE, 'Cancel'];
const CANCEL_INDEX = SHEET_OPTIONS.length - 1;

const moderate = (post: WallPost) => {
  const report = () => {
    actions.hidePost(post.id);
    Alert.alert('Thanks for telling us', 'We hid this post. Our team reviews every report.');
  };
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      { options: SHEET_OPTIONS, destructiveButtonIndex: 0, cancelButtonIndex: CANCEL_INDEX },
      (index) => {
        if (index === 0) report();
        if (index === 1) actions.hidePost(post.id);
      },
    );
    return;
  }
  Alert.alert('This post', undefined, [
    { text: REPORT, style: 'destructive', onPress: report },
    { text: HIDE, onPress: () => actions.hidePost(post.id) },
    { text: 'Cancel', style: 'cancel' },
  ]);
};

function PostCard({ post, prayed }: { post: WallPost; prayed: boolean }) {
  const count = post.prayers + (prayed ? 1 : 0);
  const pray = () => {
    if (!prayed) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    actions.togglePrayedFor(post.id);
  };
  return (
    <Card>
      <View style={styles.postHead}>
        <View style={styles.avatar}>
          <T variant="sub" style={styles.semibold}>{post.name.charAt(0)}</T>
        </View>
        <View style={styles.flex}>
          <T variant="callout" style={styles.semibold}>{post.name}</T>
          <T variant="caption" color={colors.muted}>
            {post.topic} · {timeAgo(post.createdAt)}
            {post.mine ? ' · only on this phone' : ''}
            {post.id.startsWith('sample') ? ' · sample' : ''}
          </T>
        </View>
        {post.mine ? null : (
          <Pressable accessibilityRole="button" accessibilityLabel="Report or hide this post" onPress={() => moderate(post)} style={styles.more}>
            <Icon name="more" color={colors.muted} />
          </Pressable>
        )}
      </View>
      <T style={styles.postText}>{post.text}</T>
      <View style={styles.postFoot}>
        <T variant="caption" color={colors.muted}>{count} {count === 1 ? 'person' : 'people'} prayed</T>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: prayed }}
          accessibilityLabel={prayed ? 'You prayed. Tap to undo.' : `Pray for ${post.name}`}
          onPress={pray}
          style={[styles.prayBtn, prayed && styles.prayBtnOn]}>
          <Icon name={prayed ? 'check' : 'hands'} size={size.iconSmall} color={prayed ? colors.white : colors.ink} />
          <T variant="sub" color={prayed ? colors.white : colors.ink} style={styles.semibold}>{prayed ? 'Prayed' : 'I prayed'}</T>
        </Pressable>
      </View>
    </Card>
  );
}

function Wall() {
  const myPosts = useApp((s) => s.myPosts);
  const hidden = useApp((s) => s.hiddenPosts);
  const prayedFor = useApp((s) => s.prayedFor);
  const [topic, setTopic] = useState<WallTopic | null>(null);
  const posts = [...myPosts, ...SAMPLE_POSTS].filter((post) => !hidden.includes(post.id) && (!topic || post.topic === topic));

  return (
    <>
      <ChipRow scroll>
        <Chip label="All" selected={!topic} onPress={() => setTopic(null)} />
        {WALL_TOPICS.map((item) => (
          <Chip key={item} label={item} selected={topic === item} onPress={() => setTopic(item)} />
        ))}
      </ChipRow>
      <View style={styles.notice}>
        <T variant="caption" color={colors.sageText}>
          The shared wall opens soon. For now you see sample posts and your own posts stay on this phone.
        </T>
      </View>
      {posts.length === 0 ? (
        <Empty title="Nothing here yet" body="No requests in this topic. Be the first to share one.">
          <Button label="Share a request" variant="outline" onPress={() => router.push('/post')} />
        </Empty>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} prayed={prayedFor.includes(post.id)} />)
      )}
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
      <Screen>
        <Segmented options={TABS} value={tab} onChange={setTab} />
        {tab === 'wall' ? <Wall /> : <Mine />}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  notice: { backgroundColor: colors.sageSoft, borderRadius: radius.sm, padding: space.md },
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
