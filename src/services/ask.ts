import type { ChatMessage, GuideVerse, Urgent } from '@/store/app';
import { refLabel } from '@/data/books';
import { billingId } from './billing';
import { ensureSignedIn, supabase } from './supabase';

/** The server reads this many messages back, so the guide can follow the conversation. */
const HISTORY = 12;

export type AskProblem = 'limit' | 'busy' | 'off' | 'failed';
export type GuideAnswer = { reply: string; urgent: Urgent; verses: GuideVerse[]; prayer: string | null; suggest: string | null; left: number };

/** True when the guide is switched on for this person. Any problem counts as no. */
export const askIsOpen = async (): Promise<boolean> => {
  const { data, error } = await supabase.rpc('ask_is_open');
  return !error && data === true;
};

/** What the guide said, with the verses and prayer it showed, so "make it shorter" makes sense to it. */
const asText = ({ text, verses, prayer }: ChatMessage): string =>
  [text, verses?.length ? `(Showed ${verses.map(refLabel).join(' and ')}.)` : '', prayer ? `(Prayer: ${prayer})` : ''].filter(Boolean).join('\n');

export const askGuide = async (chat: readonly ChatMessage[]): Promise<GuideAnswer | { error: AskProblem }> => {
  try {
    await ensureSignedIn();
    const messages = chat.slice(-HISTORY).map((message) => ({ role: message.role, text: message.role === 'user' ? message.text : asText(message) }));
    const { data, error } = await supabase.functions.invoke<GuideAnswer | { error: AskProblem }>('ask', { body: { messages, billingId: await billingId() } });
    return error || !data ? { error: 'failed' } : data;
  } catch {
    return { error: 'failed' };
  }
};
