import type { PostgrestError } from '@supabase/supabase-js';

import type { PostStatus, WallTopicDb } from './database.types';
import { ensureSignedIn, supabase } from './supabase';

export type WallPost = {
  id: string;
  name: string;
  topic: WallTopicDb;
  text: string;
  status: PostStatus;
  prayers: number;
  createdAt: string;
};

const FEED_SIZE = 50;

const listeners = new Set<() => void>();
/** Lets open screens reload after a post is shared from the sheet. */
export const onWallChange = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const notifyWallChange = (): void => listeners.forEach((listener) => listener());
const POST_COLUMNS = 'id, display_name, topic, body, status, prayer_count, created_at';

/** Friendly text for the errors the database raises on purpose. */
const SERVER_MESSAGES: Record<string, string> = {
  post_blocked: 'Please reword your request. Keep the wall kind and safe for everyone.',
  post_limit: 'You can share up to 5 requests a day. Try again tomorrow.',
};

export class WallError extends Error {}

const fail = (error: PostgrestError | Error): never => {
  const known = Object.keys(SERVER_MESSAGES).find((code) => error.message.includes(code));
  throw new WallError(known ? SERVER_MESSAGES[known] : 'Could not reach the Prayer Wall. Check your connection and try again.');
};

const toPost = (row: {
  id: string;
  display_name: string;
  topic: WallTopicDb;
  body: string;
  status: PostStatus;
  prayer_count: number;
  created_at: string;
}): WallPost => ({
  id: row.id,
  name: row.display_name,
  topic: row.topic,
  text: row.body,
  status: row.status,
  prayers: row.prayer_count,
  createdAt: row.created_at,
});

/** Approved posts plus this person's own posts still waiting for review, newest first. */
export const fetchWall = async (): Promise<{ posts: WallPost[]; prayedFor: string[] }> => {
  try {
    await ensureSignedIn();
  } catch (error) {
    return fail(error instanceof Error ? error : new Error(String(error)));
  }
  const [posts, prayers] = await Promise.all([
    supabase.from('wall_posts').select(POST_COLUMNS).order('created_at', { ascending: false }).limit(FEED_SIZE),
    supabase.from('wall_prayers').select('post_id'),
  ]);
  if (posts.error) return fail(posts.error);
  if (prayers.error) return fail(prayers.error);
  return { posts: posts.data.map(toPost), prayedFor: prayers.data.map((row) => row.post_id) };
};

export const shareRequest = async (text: string, topic: WallTopicDb, name: string): Promise<WallPost> => {
  await ensureSignedIn();
  const { data, error } = await supabase.from('wall_posts').insert({ body: text, topic, display_name: name }).select(POST_COLUMNS).single();
  if (error) return fail(error);
  notifyWallChange();
  return toPost(data);
};

export const setPrayed = async (postId: string, prayed: boolean): Promise<void> => {
  const { error } = prayed
    ? await supabase.from('wall_prayers').insert({ post_id: postId })
    : await supabase.from('wall_prayers').delete().eq('post_id', postId);
  if (error && error.code !== '23505') fail(error);
};

export const reportPost = async (postId: string, reason: string): Promise<void> => {
  const { error } = await supabase.from('wall_reports').insert({ post_id: postId, reason });
  if (error && error.code !== '23505') fail(error);
};

export const blockAuthor = async (postId: string): Promise<void> => {
  const { error } = await supabase.rpc('block_author', { post_id: postId });
  if (error) fail(error);
};

export const deleteWallPost = async (postId: string): Promise<void> => {
  const { error } = await supabase.from('wall_posts').delete().eq('id', postId);
  if (error) fail(error);
};

/** Removes the person's account and everything they posted, then signs out. */
export const deleteServerAccount = async (): Promise<void> => {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return;
  const { error } = await supabase.rpc('delete_my_account');
  if (error) fail(error);
  await supabase.auth.signOut({ scope: 'local' });
};
