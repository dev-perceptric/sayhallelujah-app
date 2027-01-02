/**
 * Ends the app's access to someone's Apple account. Apple asks for this when a person deletes their account.
 * https://developer.apple.com/documentation/signinwithapplerestapi/revoke-tokens
 */
export type AppleKey = { teamId: string; keyId: string; clientId: string; privateKey: string };

const APPLE = 'https://appleid.apple.com';
const SECRET_SECONDS = 300;
const TIMEOUT_MS = 8_000;

const base64url = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64 = (text: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
const encode = (value: unknown): string => base64url(new TextEncoder().encode(JSON.stringify(value)));

/** The short-lived password Apple wants: a token signed with the .p8 key. `privateKey` is the .p8 text without its first and last line. */
export const clientSecret = async ({ teamId, keyId, clientId, privateKey }: AppleKey, now = Date.now()): Promise<string> => {
  const key = await crypto.subtle.importKey('pkcs8', fromBase64(privateKey), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const issued = Math.floor(now / 1000);
  const body = `${encode({ alg: 'ES256', kid: keyId })}.${encode({ iss: teamId, iat: issued, exp: issued + SECRET_SECONDS, aud: APPLE, sub: clientId })}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(body));
  return `${body}.${base64url(new Uint8Array(signature))}`;
};

const post = async (path: string, form: Record<string, string>): Promise<Response> => {
  const response = await fetch(`${APPLE}${path}`, { method: 'POST', body: new URLSearchParams(form), signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`apple ${path}: ${response.status}`);
  return response;
};

/** The Apple ID inside an identity token. It comes straight from Apple over HTTPS, so its signature needs no check. */
const appleIdIn = (token: string): string => JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub;

/** Trades the one-time code for a token, checks it belongs to `appleId`, then has Apple revoke it. */
export const revoke = async (key: AppleKey, code: string, appleId: string): Promise<void> => {
  const login = { client_id: key.clientId, client_secret: await clientSecret(key) };
  const tokens = (await (await post('/auth/token', { ...login, code, grant_type: 'authorization_code' })).json()) as { refresh_token: string; id_token: string };
  if (appleIdIn(tokens.id_token) !== appleId) throw new Error('apple: another Apple ID');
  await post('/auth/revoke', { ...login, token: tokens.refresh_token, token_type_hint: 'refresh_token' });
};
