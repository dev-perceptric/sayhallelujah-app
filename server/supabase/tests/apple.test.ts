import assert from 'node:assert/strict';
import { test } from 'node:test';

import { clientSecret, revoke } from '../functions/apple-revoke/apple.ts';

const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const privateKey = Buffer.from(await crypto.subtle.exportKey('pkcs8', pair.privateKey)).toString('base64');
const key = { teamId: 'TEAM', keyId: 'KEY', clientId: 'app.sayhallelujah', privateKey };
const read = (part: string) => JSON.parse(Buffer.from(part, 'base64url').toString());

/** Stands in for Apple, and keeps what it was sent. */
const fakeApple = (sub: string, tokenStatus = 200) => {
  const calls: { path: string; form: URLSearchParams }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ path: new URL(url).pathname, form: init.body as URLSearchParams });
    const idToken = `x.${Buffer.from(JSON.stringify({ sub })).toString('base64url')}.x`;
    return url.endsWith('/auth/token') ? Response.json({ refresh_token: 'refresh', id_token: idToken }, { status: tokenStatus }) : new Response(null);
  }) as typeof fetch;
  return calls;
};

test('the client secret is signed the way Apple asks', async () => {
  const [head, body, signature] = (await clientSecret(key, 1_000_000)).split('.');
  assert.deepEqual(read(head), { alg: 'ES256', kid: 'KEY' });
  assert.deepEqual(read(body), { iss: 'TEAM', iat: 1000, exp: 1300, aud: 'https://appleid.apple.com', sub: 'app.sayhallelujah' });
  const valid = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pair.publicKey, Buffer.from(signature, 'base64url'), new TextEncoder().encode(`${head}.${body}`));
  assert.ok(valid);
});

test('the code is traded for a token, and that token is revoked', async () => {
  const calls = fakeApple('ann');
  await revoke(key, 'one-time', 'ann');
  assert.deepEqual(calls.map((call) => call.path), ['/auth/token', '/auth/revoke']);
  assert.equal(calls[0].form.get('code'), 'one-time');
  assert.equal(calls[1].form.get('token'), 'refresh');
  assert.equal(calls[1].form.get('client_id'), 'app.sayhallelujah');
});

test("someone else's Apple ID is left alone", async () => {
  const calls = fakeApple('bob');
  await assert.rejects(revoke(key, 'one-time', 'ann'), /another Apple ID/);
  assert.equal(calls.length, 1);
});

test('a code Apple refuses is an error', async () => {
  fakeApple('ann', 400);
  await assert.rejects(revoke(key, 'old', 'ann'), /400/);
});
