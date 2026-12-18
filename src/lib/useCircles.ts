import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { fetchCirclePosts, fetchCircles, myUserId, onCirclesChange, type Circle, type CirclePost } from '@/services/circles';

const messageOf = (error: unknown, fallback: string): string => (error instanceof Error ? error.message : fallback);

type CirclesState = { circles: Circle[]; loaded: boolean; error: string | null };

/** The person's circles. Reloads when a screen opens and after any circle change. */
export const useCircles = (active = true) => {
  const [state, setState] = useState<CirclesState>({ circles: [], loaded: false, error: null });

  const load = useCallback(async () => {
    try {
      setState({ circles: await fetchCircles(), loaded: true, error: null });
    } catch (error) {
      setState((current) => ({ ...current, loaded: true, error: messageOf(error, 'Could not load your circles.') }));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (active) load();
    }, [active, load]),
  );
  useEffect(() => onCirclesChange(load), [load]);

  return { ...state, reload: load };
};

type FeedState = { posts: CirclePost[]; prayedFor: string[]; me: string | null; loaded: boolean; error: string | null };

/** One circle's requests, with helpers to update a card right away while the server catches up. */
export const useCircleFeed = (circleId: string) => {
  const [feed, setFeed] = useState<FeedState>({ posts: [], prayedFor: [], me: null, loaded: false, error: null });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [{ posts, prayedFor }, me] = await Promise.all([fetchCirclePosts(circleId), myUserId()]);
      setFeed({ posts, prayedFor, me, loaded: true, error: null });
    } catch (error) {
      setFeed((current) => ({ ...current, loaded: true, error: messageOf(error, 'Could not load this circle.') }));
    }
  }, [circleId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  useEffect(() => onCirclesChange(load), [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const togglePrayed = (postId: string, prayed: boolean) =>
    setFeed((current) => ({
      ...current,
      prayedFor: prayed ? [...current.prayedFor, postId] : current.prayedFor.filter((id) => id !== postId),
      posts: current.posts.map((post) => (post.id === postId ? { ...post, prayers: Math.max(0, post.prayers + (prayed ? 1 : -1)) } : post)),
    }));

  return { ...feed, refreshing, refresh, togglePrayed };
};
