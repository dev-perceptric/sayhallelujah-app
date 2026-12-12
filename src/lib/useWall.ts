import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { fetchWall, onWallChange, type WallPost } from '@/services/wall';
import { actions } from '@/store/app';

type WallState = { posts: WallPost[]; loaded: boolean; error: string | null };

/** Loads the Prayer Wall when the screen opens, after a new post, and on pull to refresh. */
export const useWall = () => {
  const [wall, setWall] = useState<WallState>({ posts: [], loaded: false, error: null });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { posts, prayedFor } = await fetchWall();
      actions.setPrayedFor(prayedFor);
      setWall({ posts, loaded: true, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not reach the Prayer Wall.';
      setWall((current) => ({ ...current, loaded: true, error: message }));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  useEffect(() => onWallChange(load), [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const updatePost = (id: string, change: (post: WallPost) => WallPost) =>
    setWall((current) => ({ ...current, posts: current.posts.map((post) => (post.id === id ? change(post) : post)) }));

  const removePost = (id: string) => setWall((current) => ({ ...current, posts: current.posts.filter((post) => post.id !== id) }));

  return { ...wall, refreshing, refresh, updatePost, removePost };
};
