import type { PostgrestError } from '@supabase/supabase-js';

import type { CircleRole } from './database.types';
import { ensureSignedIn, supabase } from './supabase';

export type CircleMember = { id: string; name: string; role: CircleRole; joinedAt: string; me: boolean };

export type Circle = {
  id: string;
  name: string;
  code: string;
  members: CircleMember[];
  /** True when the person using the app runs this circle. */
  owner: boolean;
};

export type CirclePost = {
  id: string;
  authorId: string;
  name: string;
  text: string;
  prayers: number;
  createdAt: string;
  answeredAt: string | null;
  answerNote: string | null;
};

const FEED_SIZE = 50;
const POST_COLUMNS = 'id, user_id, display_name, body, prayer_count, answered_at, answer_note, created_at';

/** Friendly text for the errors the database raises on purpose. */
const SERVER_MESSAGES: Record<string, string> = {
  post_blocked: 'Please reword that. Keep it kind and safe for everyone.',
  post_limit: 'You can share up to 20 circle requests a day. Try again tomorrow.',
  circle_limit: 'You can start up to 10 circles.',
  circle_full: 'This circle is full.',
  join_limit: 'Too many wrong codes. Try again in an hour.',
  not_owner: 'Only the person who runs this circle can do that.',
  not_moderator: 'Only moderators can do that.',
};

export class CircleError extends Error {}

const fail = (error: PostgrestError | Error): never => {
  const known = Object.keys(SERVER_MESSAGES).find((code) => error.message.includes(code));
  throw new CircleError(known ? SERVER_MESSAGES[known] : 'Could not reach your circles. Check your connection and try again.');
};

const signedIn = async (): Promise<void> => {
  try {
    await ensureSignedIn();
  } catch (error) {
    fail(error instanceof Error ? error : new Error(String(error)));
  }
};

const listeners = new Set<() => void>();
/** Lets open screens reload after a change made on another screen or a push alert. */
export const onCirclesChange = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const refreshCircles = (): void => listeners.forEach((listener) => listener());

export const myUserId = async (): Promise<string | null> => {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
};

type MemberRow = { circle_id: string; user_id: string; display_name: string; role: CircleRole; joined_at: string };

const toMember = (row: MemberRow, me: string | null): CircleMember => ({ id: row.user_id, name: row.display_name, role: row.role, joinedAt: row.joined_at, me: row.user_id === me });

const byJoined = (a: CircleMember, b: CircleMember): number => a.joinedAt.localeCompare(b.joinedAt);

/** Every circle the person belongs to, with its members, newest first. */
export const fetchCircles = async (): Promise<Circle[]> => {
  await signedIn();
  const [circles, members, me] = await Promise.all([
    supabase.from('circles').select('id, name, invite_code, owner_id, created_at').order('created_at', { ascending: false }),
    supabase.from('circle_members').select('circle_id, user_id, display_name, role, joined_at'),
    myUserId(),
  ]);
  if (circles.error) return fail(circles.error);
  if (members.error) return fail(members.error);
  return circles.data.map((row) => ({
    id: row.id,
    name: row.name,
    code: row.invite_code,
    owner: row.owner_id !== null && row.owner_id === me,
    members: members.data.filter((member) => member.circle_id === row.id).map((member) => toMember(member, me)).sort(byJoined),
  }));
};

const toPost = (row: {
  id: string;
  user_id: string;
  display_name: string;
  body: string;
  prayer_count: number;
  answered_at: string | null;
  answer_note: string | null;
  created_at: string;
}): CirclePost => ({
  id: row.id,
  authorId: row.user_id,
  name: row.display_name,
  text: row.body,
  prayers: row.prayer_count,
  createdAt: row.created_at,
  answeredAt: row.answered_at,
  answerNote: row.answer_note,
});

/** One circle's requests, newest first, and which of them the person has prayed for. */
export const fetchCirclePosts = async (circleId: string): Promise<{ posts: CirclePost[]; prayedFor: string[] }> => {
  await signedIn();
  const posts = await supabase.from('circle_posts').select(POST_COLUMNS).eq('circle_id', circleId).order('created_at', { ascending: false }).limit(FEED_SIZE);
  if (posts.error) return fail(posts.error);
  const ids = posts.data.map((row) => row.id);
  const prayers = ids.length ? await supabase.from('circle_prayers').select('post_id').in('post_id', ids) : { data: [], error: null };
  if (prayers.error) return fail(prayers.error);
  return { posts: posts.data.map(toPost), prayedFor: prayers.data.map((row) => row.post_id) };
};

export const createCircle = async (name: string, displayName: string): Promise<string> => {
  await signedIn();
  const { data, error } = await supabase.rpc('create_circle', { name: name.trim(), display_name: displayName.trim() });
  if (error) return fail(error);
  refreshCircles();
  return data;
};

/** Joins with an invite code. Returns null when the code matches no circle. */
export const joinCircle = async (code: string, displayName: string): Promise<string | null> => {
  await signedIn();
  const { data, error } = await supabase.rpc('join_circle', { code: code.trim().toUpperCase(), display_name: displayName.trim() });
  if (error) return fail(error);
  if (data) refreshCircles();
  return data;
};

export const leaveCircle = async (circleId: string): Promise<void> => {
  const { error } = await supabase.rpc('leave_circle', { circle_id: circleId });
  if (error) fail(error);
  refreshCircles();
};

export const removeMember = async (circleId: string, memberId: string): Promise<void> => {
  const { error } = await supabase.rpc('remove_circle_member', { circle_id: circleId, member_id: memberId });
  if (error) fail(error);
  refreshCircles();
};

export const resetInviteCode = async (circleId: string): Promise<string> => {
  const { data, error } = await supabase.rpc('reset_circle_code', { circle_id: circleId });
  if (error) return fail(error);
  refreshCircles();
  return data;
};

export const renameCircle = async (circleId: string, name: string): Promise<void> => {
  const { error } = await supabase.rpc('rename_circle', { circle_id: circleId, name: name.trim() });
  if (error) fail(error);
  refreshCircles();
};

export const shareCircleRequest = async (circleId: string, text: string, displayName: string): Promise<void> => {
  await signedIn();
  const { error } = await supabase.from('circle_posts').insert({ circle_id: circleId, body: text.trim(), display_name: displayName.trim() });
  if (error) fail(error);
  refreshCircles();
};

export const setCirclePrayed = async (postId: string, prayed: boolean): Promise<void> => {
  const { error } = prayed
    ? await supabase.from('circle_prayers').insert({ post_id: postId })
    : await supabase.from('circle_prayers').delete().eq('post_id', postId);
  if (error && error.code !== '23505') fail(error);
};

export const markCircleAnswered = async (postId: string, note: string): Promise<void> => {
  const { error } = await supabase.rpc('mark_circle_answered', { post_id: postId, note: note.trim() || null });
  if (error) fail(error);
  refreshCircles();
};

export const deleteCirclePost = async (postId: string): Promise<void> => {
  const { error } = await supabase.from('circle_posts').delete().eq('id', postId);
  if (error) fail(error);
  refreshCircles();
};

/* ---------- Report and block ---------- */

/** Hides the request for this person and asks the moderators to read it. */
export const reportCirclePost = async (postId: string, reason: string): Promise<void> => {
  const { error } = await supabase.rpc('report_circle_post', { post_id: postId, reason });
  if (error) fail(error);
  refreshCircles();
};

/** Hides this person's requests in every circle, and stops alerts from them. */
export const blockMember = async (circleId: string, memberId: string): Promise<void> => {
  const { error } = await supabase.rpc('block_circle_member', { circle_id: circleId, member_id: memberId });
  if (error) fail(error);
  refreshCircles();
};

export const fetchBlockedMembers = async (): Promise<{ id: string; name: string; since: string }[]> => {
  await signedIn();
  const { data, error } = await supabase.from('circle_blocks').select('blocked_id, display_name, created_at').order('created_at', { ascending: false });
  if (error) return fail(error);
  return data.map((row) => ({ id: row.blocked_id, name: row.display_name, since: row.created_at }));
};

export const unblockMember = async (memberId: string): Promise<void> => {
  const { error } = await supabase.from('circle_blocks').delete().eq('blocked_id', memberId);
  if (error) fail(error);
  refreshCircles();
};

/* ---------- Moderators ---------- */

export type ReportedRequest = { id: string; name: string; text: string; answerNote: string | null; createdAt: string; reports: number; reasons: string[] };

export const fetchReportedRequests = async (): Promise<ReportedRequest[]> => {
  const { data, error } = await supabase.rpc('circle_review_queue');
  if (error) return fail(error);
  return data.map((row) => ({
    id: row.id,
    name: row.display_name,
    text: row.body,
    answerNote: row.answer_note,
    createdAt: row.created_at,
    reports: row.report_count,
    reasons: row.reasons,
  }));
};

export const moderateCirclePost = async (postId: string, remove: boolean): Promise<void> => {
  const { error } = await supabase.rpc('moderate_circle_post', { post_id: postId, remove });
  if (error) fail(error);
  refreshCircles();
};

/** The message people send to invite someone. The link opens the join screen with the code filled in. */
export const inviteMessage = (circle: Pick<Circle, 'name' | 'code'>): string =>
  `Join my prayer circle "${circle.name}" on SayHallelujah. Open the app, go to Pray, then Circles, and enter code ${circle.code}.\n\nsayhallelujah://circle/join?code=${circle.code}`;
