import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Empty, Screen } from '@/components/Controls';
import { T } from '@/components/T';
import { DANGER, timeAgo } from '@/data/wall';
import { useIsModerator } from '@/lib/useModerator';
import { CircleError, fetchReportedRequests, moderateCirclePost, type ReportedRequest } from '@/services/circles';
import { fetchReviewQueue, moderatePost, WallError, type ReviewPost } from '@/services/wall';
import { colors, fonts, radius, size, space } from '@/theme';

/** One card in the queue: a Prayer Wall post, or a reported circle request. */
type Item = {
  id: string;
  name: string;
  place: string;
  text: string;
  createdAt: string;
  hidden: boolean;
  why: string;
  reasons: string[];
  yes: string;
  no: string;
  decide: (keep: boolean) => Promise<void>;
};
type Load = { items: Item[]; loaded: boolean; error: string | null };

const errorText = (error: unknown): string =>
  error instanceof WallError || error instanceof CircleError ? error.message : 'Could not load the requests. Check your connection and try again.';

const plural = (reports: number): string => `${reports} ${reports === 1 ? 'report' : 'reports'}`;

const fromWall = (post: ReviewPost): Item => {
  const hidden = post.status === 'hidden';
  return {
    ...post,
    place: post.topic,
    hidden,
    why: hidden ? `Hidden after ${plural(post.reports)}` : 'New request',
    yes: hidden ? 'Restore' : 'Approve',
    no: hidden ? 'Remove' : 'Reject',
    decide: (keep) => moderatePost(post.id, keep ? 'approved' : 'rejected'),
  };
};

const fromCircle = (request: ReportedRequest): Item => ({
  ...request,
  place: 'Prayer circle',
  text: request.answerNote ? `${request.text}\n\n🙌 ${request.answerNote}` : request.text,
  hidden: true,
  why: plural(request.reports),
  yes: 'Keep',
  no: 'Remove',
  decide: (keep) => moderateCirclePost(request.id, !keep),
});

/** Reports come first, because someone may be in danger. */
const fetchItems = async (): Promise<Item[]> => {
  const [circles, wall] = await Promise.all([fetchReportedRequests(), fetchReviewQueue()]);
  return [...circles.map(fromCircle), ...wall.map(fromWall)];
};

function ReviewCard({ item, onDecide }: { item: Item; onDecide: (item: Item, keep: boolean) => void }) {
  const danger = item.reasons.includes(DANGER);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.avatar}>
          <T variant="sub" style={styles.bold}>{item.name.charAt(0)}</T>
        </View>
        <View style={styles.flex}>
          <T variant="callout" style={styles.bold}>{item.name}</T>
          <T variant="caption" color={colors.muted}>{item.place} · {timeAgo(item.createdAt)}</T>
        </View>
        <View style={[styles.badge, item.hidden && styles.badgeHidden]}>
          <T variant="caption" color={colors.ink}>{item.why}</T>
        </View>
      </View>
      <T variant="quote">{item.text}</T>
      {item.reasons.length > 0 ? (
        <View style={[styles.reasons, danger && styles.reasonsDanger]}>
          <T variant="caption" color={danger ? colors.danger : colors.muted} style={styles.bold}>
            {danger ? '⚠️ Reported as a person in danger' : 'Reported for'}
          </T>
          <T variant="caption" color={colors.muted}>{item.reasons.join(' · ')}</T>
        </View>
      ) : null}
      <View style={styles.actions}>
        <Button label={item.no} variant="outline" onPress={() => onDecide(item, false)} style={styles.flex} />
        <Button label={item.yes} variant="accent" onPress={() => onDecide(item, true)} style={styles.flex} />
      </View>
    </View>
  );
}

export default function Review() {
  const moderator = useIsModerator();
  const [state, setState] = useState<Load>({ items: [], loaded: false, error: null });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const items = await fetchItems();
      setState({ items, loaded: true, error: null });
    } catch (error) {
      setState({ items: [], loaded: true, error: errorText(error) });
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

  const decide = async (item: Item, keep: boolean) => {
    Haptics.selectionAsync();
    setState((current) => ({ ...current, items: current.items.filter((other) => other.id !== item.id) }));
    try {
      await item.decide(keep);
    } catch (error) {
      setState((current) => ({ ...current, items: [item, ...current.items] }));
      Alert.alert('Could not save', errorText(error));
    }
  };

  if (!moderator) {
    return (
      <Screen>
        <Empty title="Moderators only" body="Sign in with a moderator email to review prayer requests." />
      </Screen>
    );
  }

  const empty = state.loaded && !state.error && state.items.length === 0;

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.muted} />}>
      <T variant="sub" color={colors.muted}>
        New requests wait here until you approve them. Wall posts with 3 reports are hidden and show up here too. Circle requests show up after 1 report.
      </T>
      {state.loaded ? null : <ActivityIndicator color={colors.muted} style={styles.loading} />}
      {state.error ? <Empty title="Could not load" body={state.error} /> : null}
      {empty ? <Empty title="All caught up 🕊️" body="Pull down to check for new requests." /> : null}
      {state.items.map((item) => (
        <ReviewCard key={item.id} item={item} onDecide={decide} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontFamily: fonts.sansSemibold },
  loading: { marginTop: space.xxl },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: space.lg, gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  badge: { borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs, backgroundColor: colors.accentSoft },
  badgeHidden: { backgroundColor: colors.peach },
  reasons: { gap: space.xxs, padding: space.md, borderRadius: radius.sm, backgroundColor: colors.page },
  reasonsDanger: { backgroundColor: colors.peach },
  actions: { flexDirection: 'row', gap: space.md },
});
