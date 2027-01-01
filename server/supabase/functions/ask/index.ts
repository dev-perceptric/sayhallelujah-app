/**
 * The Bible guide. The app sends the last few messages, this asks OpenAI, and the answer goes back.
 * Nothing that people write is stored or logged here. The database only keeps how many questions someone asked today.
 */
import { readAnswer, requestBody, type Turn } from './guide.ts';

const env = (name: string): string => Deno.env.get(name) ?? '';
const SUPABASE_URL = env('SUPABASE_URL');
const SERVICE_KEY = env('SUPABASE_SERVICE_ROLE_KEY');

const MAX_TURNS = 12;
const MAX_QUESTION = 1000;
const MAX_TEXT = 3000;
const ANSWER_TIMEOUT_MS = 40_000;
const LOOKUP_TIMEOUT_MS = 8_000;

const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (body: unknown, status = 200): Response => Response.json(body, { status, headers: HEADERS });

/** The signed-in person's id, or null. Guests count too, since the app signs them in on its own. */
const whoIs = async (authorization: string): Promise<string | null> => {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { authorization, apikey: env('SUPABASE_ANON_KEY') },
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
  });
  if (!response.ok) return null;
  return ((await response.json()) as { id?: string }).id ?? null;
};

const rpc = async <T>(name: string, args: Record<string, unknown>): Promise<T> => {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${SERVICE_KEY}`, apikey: SERVICE_KEY, 'content-type': 'application/json' },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
};

/** Asks RevenueCat, so nobody can get the bigger limit by only claiming to have Plus. */
const hasPlus = async (billingId: unknown): Promise<boolean> => {
  const key = env('REVENUECAT_IOS_KEY');
  if (!key || typeof billingId !== 'string' || !billingId) return false;
  try {
    const response = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(billingId)}`, {
      headers: { authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    });
    if (!response.ok) return false;
    const { subscriber } = (await response.json()) as { subscriber?: { entitlements?: { plus?: { expires_date: string | null } } } };
    const plus = subscriber?.entitlements?.plus;
    return Boolean(plus && (plus.expires_date === null || new Date(plus.expires_date) > new Date()));
  } catch {
    return false;
  }
};

/** Keeps the newest messages that fit. Null when the request isn't a conversation that ends with a question. */
const readTurns = (value: unknown): Turn[] | null => {
  if (!Array.isArray(value)) return null;
  const turns = value.slice(-MAX_TURNS);
  const valid = turns.every((turn) => (turn?.role === 'user' || turn?.role === 'assistant') && typeof turn.text === 'string' && turn.text.trim() && turn.text.length <= MAX_TEXT);
  const last = turns.at(-1);
  if (!valid || last?.role !== 'user' || last.text.length > MAX_QUESTION) return null;
  return turns.map(({ role, text }) => ({ role, text }));
};

const hash = async (value: string): Promise<string> => {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
};

type Taken = { result: 'ok' | 'off' | 'limit' | 'busy'; left: number };

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEADERS });
  if (request.method !== 'POST') return reply({ error: 'method' }, 405);

  let person: string | null = null;
  let counted = false;
  try {
    person = await whoIs(request.headers.get('authorization') ?? '');
    if (!person) return reply({ error: 'signed_out' }, 401);
    const body = await request.json().catch(() => null);
    const turns = readTurns(body?.messages);
    if (!turns) return reply({ error: 'bad_request' }, 400);

    let taken = await rpc<Taken>('ask_take', { person, plus: false });
    if (taken.result === 'limit' && (await hasPlus(body.billingId))) taken = await rpc<Taken>('ask_take', { person, plus: true });
    if (taken.result !== 'ok') return reply({ error: taken.result });
    counted = true;

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { authorization: `Bearer ${env('OPENAI_API_KEY')}`, 'content-type': 'application/json' },
      body: JSON.stringify(requestBody(turns, await hash(person))),
      signal: AbortSignal.timeout(ANSWER_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`openai: ${response.status}`);
    return reply({ ...readAnswer(await response.json()), left: taken.left });
  } catch (error) {
    console.error('ask failed:', error instanceof Error ? error.message : 'unknown');
    // A question that got no answer doesn't count toward the day.
    if (person && counted) await rpc('ask_give_back', { person }).catch(() => undefined);
    return reply({ error: 'failed' }, 502);
  }
});
