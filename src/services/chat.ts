import { FunctionsHttpError } from '@supabase/supabase-js';

import type { ChatMessage } from '@/store/app';
import { ensureSignedIn, supabase } from './supabase';

/** How much of the conversation goes with each question. Keep in step with the bible-chat function. */
const HISTORY = 20;

/** Friendly text for the errors the server sends on purpose. */
const SERVER_MESSAGES: Record<string, string> = {
  chat_limit: "That's 20 questions for today. Come back tomorrow, and we'll pick up where you left off.",
  chat_busy: 'So many people are asking today that we have to pause until tomorrow. The whole Bible is still here to read and search.',
  no_answer: "We couldn't answer that one. Try asking it another way.",
};
const UNREACHABLE = "We couldn't get an answer. Check your connection and try again.";

export class ChatError extends Error {}

const problem = async (error: unknown): Promise<string> => {
  if (!(error instanceof FunctionsHttpError)) return UNREACHABLE;
  const body = await (error.context as Response).json().catch(() => null);
  return SERVER_MESSAGES[body?.error] ?? UNREACHABLE;
};

/** The newest messages, starting with one of the person's, as the AI expects. */
const recent = (messages: readonly ChatMessage[]): ChatMessage[] => {
  const last = messages.slice(-HISTORY);
  return last.slice(last.findIndex((message) => message.role === 'user'));
};

/** Sends the conversation, which ends with the person's question, and returns the answer. */
export const askBible = async (messages: readonly ChatMessage[]): Promise<string> => {
  try {
    await ensureSignedIn();
  } catch {
    throw new ChatError(UNREACHABLE);
  }
  const { data, error } = await supabase.functions.invoke<{ text: string }>('bible-chat', {
    body: { messages: recent(messages).map(({ role, text }) => ({ role, text })) },
  });
  if (error || !data) throw new ChatError(await problem(error));
  return data.text;
};
