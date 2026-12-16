/* The APNs sender (src/push.js) against a fake Apple: the signed token checks out with the key's public half, the
   request is shaped as Apple wants, and a token is tried in production, then sandbox. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apns, pusherFor } from '../src/push.js';

async function keyPair() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const der = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  const pem = `-----BEGIN PRIVATE KEY-----\n${btoa(String.fromCharCode(...der)).replace(/.{64}/g, '$&\n')}\n-----END PRIVATE KEY-----\n`;
  return { pem, publicKey: pair.publicKey };
}
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function withApple(answer, fn) {
  const real = globalThis.fetch, asked = [];
  globalThis.fetch = async (url, init) => { asked.push({ url: String(url), init }); return answer(String(url), init); };
  try { await fn(asked); } finally { globalThis.fetch = real; }
}
const TOKEN = 'ab'.repeat(32);
const NOTE = { title: 'Train 5 is 25 min late', body: 'Now leaves Denver at 8:30 AM.', data: { trip: 't1', kind: 'delay' }, collapseId: 't1:delay:25', threadId: 't1' };

test('a push is signed with the key and shaped as Apple wants', async () => {
  const { pem, publicKey } = await keyPair();
  const p = apns({ key: pem, keyId: 'KEY1234567', teamId: 'TEAM123456', topic: 'io.example.app' });
  await withApple(() => new Response(null, { status: 200 }), async (asked) => {
    assert.deepEqual(await p.send({ token: TOKEN, env: 'production' }, NOTE), { status: 'sent', env: 'production' });
    const { url, init } = asked[0];
    assert.equal(url, `https://api.push.apple.com/3/device/${TOKEN}`);
    assert.equal(init.headers['apns-topic'], 'io.example.app');
    assert.equal(init.headers['apns-push-type'], 'alert');
    assert.equal(init.headers['apns-collapse-id'], 't1:delay:25');
    assert.deepEqual(JSON.parse(init.body), { aps: { alert: { title: NOTE.title, body: NOTE.body }, sound: 'default', 'thread-id': 't1' }, trip: 't1', kind: 'delay' });
    const [head, claims, sig] = init.headers.authorization.replace(/^bearer /, '').split('.');
    assert.deepEqual(JSON.parse(new TextDecoder().decode(unb64(head))), { alg: 'ES256', kid: 'KEY1234567' });
    assert.equal(JSON.parse(new TextDecoder().decode(unb64(claims))).iss, 'TEAM123456');
    assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, publicKey, unb64(sig), new TextEncoder().encode(`${head}.${claims}`)));
  });
});

test('a token of unknown environment: production first, then sandbox; unknown to both, gone', async () => {
  const { pem } = await keyPair();
  const p = apns({ key: pem, keyId: 'K', teamId: 'T', topic: 'x' });
  const bad = () => new Response(JSON.stringify({ reason: 'BadDeviceToken' }), { status: 400 });
  await withApple((url) => (url.includes('sandbox') ? new Response(null, { status: 200 }) : bad()), async (asked) => {
    assert.deepEqual(await p.send({ token: TOKEN, env: null }, NOTE), { status: 'sent', env: 'sandbox' });
    assert.deepEqual(asked.map((a) => new URL(a.url).host), ['api.push.apple.com', 'api.sandbox.push.apple.com']);
  });
  await withApple(bad, async () => assert.equal((await p.send({ token: TOKEN, env: null }, NOTE)).status, 'gone'));
  await withApple(() => new Response(JSON.stringify({ reason: 'Unregistered' }), { status: 410 }),
    async () => assert.equal((await p.send({ token: TOKEN, env: 'sandbox' }, NOTE)).status, 'gone'));
  await withApple(() => new Response(JSON.stringify({ reason: 'TooManyRequests' }), { status: 429 }),
    async () => assert.rejects(p.send({ token: TOKEN, env: 'sandbox' }, NOTE), /429 TooManyRequests/));
});

test('pusherFor: apns needs its key, id and team; the topic comes from APPLE_APP_IDS', async () => {
  assert.equal(pusherFor({}), null);
  assert.equal(pusherFor({ PUSH_PROVIDER: 'apns', APNS_KEY_ID: 'K', APNS_TEAM_ID: 'T' }), null);
  const { pem } = await keyPair();
  const p = pusherFor({ PUSH_PROVIDER: 'apns', APNS_KEY: pem, APNS_KEY_ID: 'K', APNS_TEAM_ID: 'T', APPLE_APP_IDS: 'KU7G7BJ878.io.github.sm3625.trackside' });
  await withApple(() => new Response(null, { status: 200 }), async (asked) => {
    await p.send({ token: TOKEN, env: 'sandbox' }, NOTE);
    assert.equal(asked[0].init.headers['apns-topic'], 'io.github.sm3625.trackside');
  });
});
