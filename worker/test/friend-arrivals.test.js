/* Friends' arrivals (src/notify.js), end to end through the scheduled recorder on the recorded Amtraker feed: when a
   trip reaches its stop, the owner's friends' phones hear "@ann arrived at …" once. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recordDelays } from '../src/index.js';
import { MemoryStore } from '../src/store/memory.js';
import { trainKey } from '../src/delays.js';
import { arrival, arrivalNote, ARRIVALS } from '../src/notify.js';

const fixtures = new URL('../../e2e/fixtures/', import.meta.url);
const AT = Date.parse(readFileSync(new URL('recorded-at.txt', fixtures), 'utf8').trim());
const AMTRAKER = readFileSync(new URL('amtraker-trains.json', fixtures), 'utf8');
const TRAINS = Object.values(JSON.parse(AMTRAKER)).flat();

const stop = (s) => ({ code: s.code, name: s.name, at: Date.parse(s.schArr || s.schDep), tz: s.tz });
const arrAt = (s) => Date.parse(s.arr || s.dep);
/* A trip on a train in the feed, getting off at a stop picked by `pick(stop, index)`: one stop before it, on. */
const used = new Set();   // one trip per train: a person can't save the same train twice
function tripWhere(id, userId, pick) {
  for (const t of TRAINS) {
    const st = t.stations;
    if (used.has(trainKey(t))) continue;
    for (let j = 1; j < st.length; j++) {
      if (!pick(st[j], j, st)) continue;
      used.add(trainKey(t));
      return { id, userId, provider: t.provider, num: String(t.trainNum), date: trainKey(t).split('|')[2],
        departAt: stop(st[j - 1]).at, createdAt: AT, data: { route: t.routeName, from: stop(st[j - 1]), to: stop(st[j]) } };
    }
  }
  throw new Error('no such stop in the fixture');
}
const reached = (s) => (s.status === 'Departed' || s.status === 'Station') && arrAt(s) - Date.parse(s.schArr || s.schDep) < 2 * 3600000;
const justArrived = (s) => reached(s) && AT - arrAt(s) >= 0 && AT - arrAt(s) < 10 * 60000;
const longAgo = (s) => reached(s) && AT - arrAt(s) > 2 * ARRIVALS.freshMs && AT - arrAt(s) < 6 * 3600000;
const ahead = (s, j, st) => !reached(s) && !st.slice(j).some(reached) && arrAt(s) - AT < 3600000 && arrAt(s) > AT;

async function setup() {
  const store = new MemoryStore();
  for (const [id, name] of [['u1', 'ann'], ['u2', 'ben'], ['u3', 'cal']]) {
    await store.createUser({ id, email: `${id}@example.com`, passwordHash: 'x', createdAt: AT });
    await store.setProfile(id, { username: name });
    await store.createSession({ tokenHash: 's' + id, userId: id, createdAt: AT, expiresAt: AT + 30 * 86400000 });
  }
  // ann and ben are friends; ben and cal have phones; cal isn't ann's friend
  await store.addFriendRequest({ requesterId: 'u1', addresseeId: 'u2', createdAt: AT });
  await store.acceptFriendRequest('u1', 'u2', AT);
  await store.putDevice({ token: 'b2'.repeat(32), userId: 'u2', sessionHash: 'su2', platform: 'ios', at: AT });
  await store.putDevice({ token: 'c3'.repeat(32), userId: 'u3', sessionHash: 'su3', platform: 'ios', at: AT });
  const sent = [];
  const env = { ACCOUNTS_STORE: store, PUSHER: { send: async (device, note) => { sent.push({ device, note }); return { status: 'sent', env: 'sandbox' }; } } };
  return { store, sent, env };
}

async function withFeed(fn) {
  const realFetch = globalThis.fetch, errors = console.error;
  globalThis.fetch = async (url) => (String(url).startsWith('https://api-v3.amtraker.com/') ? new Response(AMTRAKER) : new Response('down', { status: 503 }));
  console.error = () => {};
  try { await fn(); } finally { globalThis.fetch = realFetch; console.error = errors; }
}

test('a friend\'s trip that just reached its stop is pushed to their friends\' phones, once', async () => {
  await withFeed(async () => {
    const { store, sent, env } = await setup();
    const trip = tripWhere('t1', 'u1', justArrived);
    await store.addTrip(trip);
    for (let m = 0; m < 15; m++) await recordDelays(env, AT + m * 60000);
    assert.equal(sent.length, 1, sent.map((x) => x.note.title).join(' / '));
    assert.equal(sent[0].device.token, 'b2'.repeat(32), 'ben, not cal');
    assert.equal(sent[0].note.title, `@ann arrived at ${trip.data.to.name}`);
    assert.match(sent[0].note.body, new RegExp(`^Train ${trip.num} .*from ${trip.data.from.name}, (on time|\\d+ min late)\\.$`));
    assert.deepEqual(sent[0].note.data, { trip: 't1', kind: 'friend-arrived' });
    assert.ok(store.friendArrivals.has('t1'));
  });
});

test('an arrival long past is marked without a push; one still ahead waits', async () => {
  await withFeed(async () => {
    const { store, sent, env } = await setup();
    await store.addTrip(tripWhere('old', 'u1', longAgo));
    await store.addTrip(tripWhere('soon', 'u1', ahead));
    await recordDelays(env, AT);
    assert.equal(sent.length, 0);
    assert.ok(store.friendArrivals.has('old'));
    assert.ok(!store.friendArrivals.has('soon'));
  });
});

test('a phone with friends\' arrivals off hears nothing', async () => {
  await withFeed(async () => {
    const { store, sent, env } = await setup();
    await store.setFriendAlerts('b2'.repeat(32), false);
    await store.addTrip(tripWhere('t1', 'u1', justArrived));
    await recordDelays(env, AT);
    assert.equal(sent.length, 0);
  });
});

test('a push that fails is tried again on the next read', async () => {
  await withFeed(async () => {
    const { store, sent, env } = await setup();
    await store.addTrip(tripWhere('t1', 'u1', justArrived));
    let fail = true;
    env.PUSHER = { send: async (device, note) => { if (fail) throw new Error('down'); sent.push(note); return { status: 'sent', env: 'production' }; } };
    await recordDelays(env, AT);
    assert.equal(sent.length, 0);
    assert.ok(!store.friendArrivals.has('t1'));
    fail = false;
    for (let m = 1; m < 12; m++) await recordDelays(env, AT + m * 60000);
    assert.equal(sent.length, 1);
  });
});

test('arrival(): standing at the stop or past it counts; a stop ahead doesn\'t', () => {
  const st = (code, status, arr) => ({ code, name: code, status, arr, schArr: arr });
  const t = { stations: [st('A', 'Departed', '2026-01-01T10:00:00Z'), st('B', 'Station', '2026-01-01T11:00:00Z'), st('C', 'Enroute', '2026-01-01T12:00:00Z')] };
  const trip = (from, to) => ({ data: { from: { code: from }, to: { code: to } } });
  assert.equal(arrival(t, trip('A', 'B')).arrived, true);
  assert.equal(arrival(t, trip('A', 'C')).arrived, false);
  assert.equal(arrival(t, trip('A', 'Z')), null);
  const note = arrivalNote({ id: 'x', num: '66', username: null, data: { route: 'Northeast Regional', from: { name: 'Washington' }, to: { name: 'Boston' } } }, { delay: 12 });
  assert.equal(note.title, 'A friend arrived at Boston');
  assert.equal(note.body, 'Train 66 Northeast Regional from Washington, 12 min late.');
});
