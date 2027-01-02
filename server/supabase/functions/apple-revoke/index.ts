/**
 * The app calls this just before it deletes an account that uses Sign in with Apple.
 * It gets a fresh one-time code from Apple's sheet, so no Apple token is ever stored.
 */
import { revoke } from './apple.ts';

const env = (name: string): string => Deno.env.get(name) ?? '';
const LOOKUP_TIMEOUT_MS = 8_000;

const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (body: unknown, status = 200): Response => Response.json(body, { status, headers: HEADERS });

type User = { identities?: { provider: string; identity_data?: { sub?: string } }[] };

/** The Apple ID saved with the signed-in account, or null. */
const appleIdOf = async (authorization: string): Promise<string | null> => {
  const response = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, {
    headers: { authorization, apikey: env('SUPABASE_ANON_KEY') },
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
  });
  if (!response.ok) return null;
  const user = (await response.json()) as User;
  return user.identities?.find((identity) => identity.provider === 'apple')?.identity_data?.sub ?? null;
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEADERS });
  if (request.method !== 'POST') return reply({ error: 'method' }, 405);
  try {
    const appleId = await appleIdOf(request.headers.get('authorization') ?? '');
    if (!appleId) return reply({ error: 'no_apple_account' }, 401);
    const body = await request.json().catch(() => null);
    if (typeof body?.code !== 'string' || !body.code) return reply({ error: 'bad_request' }, 400);
    await revoke(
      { teamId: env('APPLE_TEAM_ID'), keyId: env('APPLE_KEY_ID'), clientId: env('APPLE_CLIENT_ID'), privateKey: env('APPLE_PRIVATE_KEY') },
      body.code,
      appleId,
    );
    return reply({ revoked: true });
  } catch (error) {
    console.error('apple-revoke failed:', error instanceof Error ? error.message : 'unknown');
    return reply({ error: 'failed' }, 502);
  }
});
