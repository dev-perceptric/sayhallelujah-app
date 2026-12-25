// Ask the Bible: takes the conversation from the app, asks Claude, and returns the answer.
// Nothing people write is stored or logged here. Only a daily count per person is kept (use_chat_question).
import Anthropic from 'npm:@anthropic-ai/sdk@1.25.0';

import { SYSTEM_PROMPT } from './prompt.ts';

const MODEL = 'claude-opus-5-6';
/** Room for the model's thinking plus the answer. The prompt keeps answers short. */
const MAX_TOKENS = 16_000;
const TIMEOUT_MS = 60_000;

/** The app sends at most this much. Keep in step with src/services/chat.ts. */
const MAX_MESSAGES = 20;
const MAX_LENGTH = 4000;

/** Reads ANTHROPIC_API_KEY, which setup.sh saves on the server. */
const claude = new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 1 });

const fail = (code: string, status: number): Response => Response.json({ error: code }, { status });

/** The conversation, or null when it isn't one the app would send. */
const readMessages = async (req: Request): Promise<Anthropic.Beta.BetaMessageParam[] | null> => {
  const body = await req.json().catch(() => null);
  const messages: unknown = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return null;
  const valid = messages.every(
    (m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.text === 'string' && m.text.trim() && m.text.length <= MAX_LENGTH,
  );
  if (!valid || messages[0].role !== 'user' || messages.at(-1).role !== 'user') return null;
  return messages.map((m) => ({ role: m.role, content: m.text }));
};

/** Counts the question as the signed-in person. The database checks who they are and their daily limit. */
const countQuestion = async (authorization: string): Promise<Response | null> => {
  const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/use_chat_question`, {
    method: 'POST',
    headers: { apikey: Deno.env.get('SUPABASE_ANON_KEY') ?? '', Authorization: authorization, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (response.ok) return null;
  const problem = await response.text();
  if (problem.includes('chat_limit')) return fail('chat_limit', 429);
  if (problem.includes('chat_busy')) return fail('chat_busy', 503);
  if (response.status === 401 || response.status === 403) return fail('signed_out', 401);
  console.error('Could not count the question', response.status, problem);
  return fail('unavailable', 500);
};

Deno.serve(async (req) => {
  const authorization = req.headers.get('Authorization');
  if (!authorization) return fail('signed_out', 401);
  const messages = await readMessages(req);
  if (!messages) return fail('bad_request', 400);

  const stopped = await countQuestion(authorization);
  if (stopped) return stopped;

  try {
    const response = await claude.beta.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      output_config: { effort: 'low' },
      system: SYSTEM_PROMPT,
      messages,
      // If a safety check wrongly stops an answer, another Claude model picks it up in the same request.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    const text = response.content
      .flatMap((block) => (block.type === 'text' ? [block.text] : []))
      .join('')
      .trim();
    if (response.stop_reason === 'refusal' || !text) return fail('no_answer', 422);
    return Response.json({ text });
  } catch (error) {
    // The status and request ID are enough to look it up. The question itself is never logged.
    if (error instanceof Anthropic.APIError) console.error('Claude request failed', error.status, error.requestID);
    else console.error('Claude request failed', error instanceof Error ? error.name : 'unknown');
    return fail('unavailable', 502);
  }
});
