import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Empty, Screen } from '@/components/Controls';
import { T } from '@/components/T';
import { timeAgo } from '@/data/wall';
import { useIsModerator } from '@/lib/useModerator';
import type { PostStatus } from '@/services/database.types';
import { fetchReviewQueue, moderatePost, WallError, type ReviewPost } from '@/services/wall';
import { colors, fonts, radius, size, space } from '@/theme';

type Load = { posts: ReviewPost[]; loaded: boolean; error: string | null };

const errorText = (error: unknown): string => (error instanceof WallError ? error.message : 'Could not reach the Prayer Wall. Check your connection and try again.');

const DANGER_REASON = 'Someone may be in danger';

/** The two choices for each kind of post in the queue. */
const CHOICES: Record<'pending' | 'hidden', { yes: string; no: string; why: (post: ReviewPost) => string }> = {
  pending: { yes: 'Approve', no: 'Reject', why: () => 'New request' },
  hidden: { yes: 'Restore', no: 'Remove', why: (post) => `Hidden after ${post.reports} ${post.reports === 1 ? 'report' : 'reports'}` },
};

function ReviewCard({ post, onDecide }: { post: ReviewPost; onDecide: (post: ReviewPost, status: PostStatus) => void }) {
  const choice = post.status === 'hidden' ? CHOICES.hidden : CHOICES.pending;
  const danger = post.reasons.includes(DANGER_REASON);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.avatar}>
          <T variant="sub" style={styles.bold}>{post.name.charAt(0)}</T>
        </View>
        <View style={styles.flex}>
          <T variant="callout" style={styles.bold}>{post.name}</T>
          <T variant="caption" color={colors.muted}>{post.topic} · {timeAgo(post.createdAt)}</T>
        </View>
        <View style={[styles.badge, post.status === 'hidden' && styles.badgeHidden]}>
          <T variant="caption" color={colors.ink}>{choice.why(post)}</T>
        </View>
      </View>
      <T variant="quote">{post.text}</T>
      {post.reasons.length > 0 ? (
        <View style={[styles.reasons, danger && styles.reasonsDanger]}>
          <T variant="caption" color={danger ? colors.danger : colors.muted} style={styles.bold}>
            {danger ? '⚠️ Reported as a person in danger' : 'Reported for'}
          </T>
          <T variant="caption" color={colors.muted}>{post.reasons.join(' · ')}</T>
        </View>
      ) : null}
      <View style={styles.actions}>
        <Button label={choice.no} variant="outline" onPress={() => onDecide(post, 'rejected')} style={styles.flex} />
        <Button label={choice.yes} variant="sage" onPress={() => onDecide(post, 'approved')} style={styles.flex} />
      </View>
    </View>
  );
}

export default function Review() {
  const moderator = useIsModerator();
  const [state, setState] = useState<Load>({ posts: [], loaded: false, error: null });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const posts = await fetchReviewQueue();
      setState({ posts, loaded: true, error: null });
    } catch (error) {
      setState({ posts: [], loaded: true, error: errorText(error) });
    }
  }, []);

  useEffect(() => {
    if (!moderator) return;
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [moderator, load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const decide = async (post: ReviewPost, status: PostStatus) => {
    Haptics.selectionAsync();
    setState((current) => ({ ...current, posts: current.posts.filter((item) => item.id !== post.id) }));
    try {
      await moderatePost(post.id, status);
    } catch (error) {
      setState((current) => ({ ...current, posts: [post, ...current.posts] }));
      Alert.alert('Could not save', errorText(error));
    }
  };

  if (!moderator) {
    return (
      <Screen>
        <Empty title="Moderators only" body="Sign in with a moderator email to review Prayer Wall requests." />
      </Screen>
    );
  }

  const empty = state.loaded && !state.error && state.posts.length === 0;

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.muted} />}>
      <T variant="sub" color={colors.muted}>
        New requests wait here until you approve them. Posts with 3 reports are hidden and show up here too.
      </T>
      {state.loaded ? null : <ActivityIndicator color={colors.muted} style={styles.loading} />}
      {state.error ? <Empty title="Could not load" body={state.error} /> : null}
      {empty ? <Empty title="All caught up 🕊️" body="Pull down to check for new requests." /> : null}
      {state.posts.map((post) => (
        <ReviewCard key={post.id} post={post} onDecide={decide} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontFamily: fonts.sansSemibold },
  loading: { marginTop: space.xxl },
  card: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: size.hairline, borderColor: colors.line, padding: space.lg, gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  badge: { borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs, backgroundColor: colors.sageSoft },
  badgeHidden: { backgroundColor: colors.peach },
  reasons: { gap: space.xxs, padding: space.md, borderRadius: radius.sm, backgroundColor: colors.cream },
  reasonsDanger: { backgroundColor: colors.peach },
  actions: { flexDirection: 'row', gap: space.md },
});
