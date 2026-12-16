/* Pushed trip alerts (src/notify.js), end to end through the scheduled recorder on the recorded Amtraker feed:
   a late train in a saved trip is pushed to its owner's phone once, and only to phones still signed in. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recordDelays } from '../src/index.js';
import { MemoryStore } from '../src/store/memory.js';
import { trainKey } from '../src/delays.js';
import { sourceOf } from '../src/notify.js';

const fixtures = new URL('../../e2e/fixtures/', import.meta.url);
const AT = Date.parse(readFileSync(new URL('recorded-at.txt', fixtures), 'utf8').trim());
const AMTRAKER = readFileSync(new URL('amtraker-trains.json', fixtures), 'utf8');
const TRAINS = Object.values(JSON.parse(AMTRAKER)).flat();

/* A saved trip on a train the feed has running late: boarding at its next stop (20+ min late, leaving within 3 h),
   off at the stop after. */
function lateTrip(id, userId) {
  for (const t of TRAINS) {
    const st = t.stations, i = st.findIndex((s) => s.status !== 'Departed');
    if (i < 1 || i > st.length - 2) continue;
    const late = (Date.parse(st[i].dep) - Date.parse(st[i].schDep)) / 60000;
    if (late < 20 || Date.parse(st[i].schDep) - AT > 3 * 3600000) continue;
    const date = trainKey(t).split('|')[2];
    const stop = (s) => ({ code: s.code, name: s.name, at: Date.parse(s.schDep || s.schArr), tz: s.tz });
    return { id, userId, provider: t.provider, num: String(t.trainNum), date, departAt: stop(st[i]).at, createdAt: AT,
      data: { route: t.routeName, from: stop(st[i]), to: stop(st[i + 1]) } };
  }
  throw new Error('no late train in the fixture');
}

async function setup() {
  const store = new MemoryStore();
  const far = AT + 30 * 86400000;
  for (const [id, phone] of [['u1', 'a1'], ['u2', null]]) {
    await store.createUser({ id, email: `${id}@example.com`, passwordHash: 'x', createdAt: AT });
    await store.createSession({ tokenHash: 's' + id, userId: id, createdAt: AT, expiresAt: far });
    if (phone) await store.putDevice({ token: phone.repeat(32), userId: id, sessionHash: 's' + id, platform: 'ios', at: AT });
  }
  const trip = lateTrip('t1', 'u1');
  await store.addTrip(trip);
  await store.addTrip(lateTrip('t2', 'u2'));   // no phone registered: nothing for u2
  const sent = [];
  const env = { ACCOUNTS_STORE: store, PUSHER: { send: async (device, note) => { sent.push({ device, note }); return { status: 'sent', env: 'sandbox' }; } } };
  return { store, trip, sent, env };
}

async function withFeed(fn) {
  const realFetch = globalThis.fetch, errors = console.error;
  globalThis.fetch = async (url) => (String(url).startsWith('https://api-v3.amtraker.com/') ? new Response(AMTRAKER) : new Response('down', { status: 503 }));
  console.error = () => {};
  try { await fn(); } finally { globalThis.fetch = realFetch; console.error = errors; }
}

test('a late train in a saved trip is pushed to its owner\'s phone once; no phone, no push', async () => {
  await withFeed(async () => {
    const { store, trip, sent, env } = await setup();
    for (let m = 0; m < 30; m++) await recordDelays(env, AT + m * 60000);
    assert.equal(sent.length, 1, sent.map((m) => m.note.title).join(' / '));
    assert.equal(sent[0].device.token, 'a1'.repeat(32));
    assert.match(sent[0].note.title, new RegExp(`^Train ${trip.num} .* is \\d+ min late$`));
    assert.match(sent[0].note.body, /Now leaves .* at /);
    assert.deepEqual(sent[0].note.data, { trip: 't1', kind: 'delay' });
    assert.equal(sent[0].note.threadId, 't1');
    // the environment Apple answered from is kept, so the next push goes straight there
    assert.equal(store.devices.get('a1'.repeat(32)).env, 'sandbox');
    assert.equal(sourceOf(trip.provider), 'amtraker');
  });
});

test('signed out: the phone gets nothing', async () => {
  await withFeed(async () => {
    const { store, sent, env } = await setup();
    await store.deleteSession('su1');
    for (let m = 0; m < 10; m++) await recordDelays(env, AT + m * 60000);
    assert.equal(sent.length, 0);
  });
});

test('a push that fails is tried again on the next read', async () => {
  await withFeed(async () => {
    const { store, sent, env } = await setup();
    let fail = true;
    env.PUSHER = { send: async (device, note) => { if (fail) throw new Error('down'); sent.push(note); return { status: 'sent', env: 'production' }; } };
    await recordDelays(env, AT);
    assert.equal(sent.length, 0);
    fail = false;
    for (let m = 1; m < 12; m++) await recordDelays(env, AT + m * 60000);
    assert.equal(sent.length, 1);
  });
});

test('a token Apple no longer knows is dropped', async () => {
  await withFeed(async () => {
    const { store, env } = await setup();
    env.PUSHER = { send: async () => ({ status: 'gone', env: null }) };
    await recordDelays(env, AT);
    assert.equal(store.devices.size, 0);
  });
});

test('no way to push: no trips are looked up and nothing is sent', async () => {
  await withFeed(async () => {
    const { store, env } = await setup();
    delete env.PUSHER;
    let looked = false;
    const list = store.listAlertTrips.bind(store);
    store.listAlertTrips = (...a) => { looked = true; return list(...a); };
    await recordDelays(env, AT);
    assert.equal(looked, false);
  });
});

test('deleting a trip drops its alert state', async () => {
  const { store } = await setup();
  await store.saveTripAlertState('t1', { delay: 30, cancelled: false, delayAt: AT }, AT);
  assert.deepEqual((await store.listAlertTrips(0, Infinity, AT)).find((t) => t.id === 't1').alertState, { delay: 30, cancelled: false, delayAt: AT });
  await store.deleteTrip('u1', 't1');
  assert.equal(store.tripAlerts.size, 0);
});
