import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { expect } from '@playwright/test';
import { trainKey } from '../../worker/src/delays.js';

const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');
/* The page's clock is held at the moment the fixtures were recorded, so their trains look live. */
export const RECORDED_AT = new Date(readFileSync(path.join(fixtures, 'recorded-at.txt'), 'utf8').trim());

/* Opens the site on fixture data. */
export async function openSite(page) {
  await page.clock.setFixedTime(RECORDED_AT);
  await page.route('https://api-v3.amtraker.com/v3/trains', (r) => r.fulfill({ path: path.join(fixtures, 'amtraker-trains.json'), contentType: 'application/json' }));
  await page.route('https://api-v3.amtraker.com/v3/stations', (r) => r.fulfill({ path: path.join(fixtures, 'amtraker-stations.json'), contentType: 'application/json' }));
  await page.route('https://tiles.openfreemap.org/**', (r) => r.abort());   // map tiles: not what's under test
  await page.goto('/');
  await expect(page.locator('#list .row').first()).toBeVisible();
}

const isPhone = (page) => page.viewportSize().width < 560;
/* On phones the list lives in a bottom sheet; pull it up so its contents can be used. */
export async function openSheet(page) {
  if (isPhone(page) && (await page.locator('#handle').getAttribute('aria-expanded')) !== 'true') await page.locator('#handle').click();
}

let n = 0;
export async function signUp(page) {
  const name = `rider${Date.now() % 1e7}${n++}`;
  if (await page.locator('#acct').isHidden()) await page.locator('#acctBtn').click();
  if (await page.locator('#acctUserRow').isHidden()) await page.locator('#acctSwitch').click();
  await page.locator('#acctUserIn').fill(name);
  await page.locator('#acctEmailIn').fill(`${name}@example.com`);
  await page.locator('#acctPwIn').fill('zephyr-to-emeryville');
  await page.locator('#acctSubmit').click();
  await page.locator('#promptSkip').click();   // the phone-number prompt
  await expect(page.locator('#acctBtn')).toHaveAttribute('data-signed-in', '');
  return name;
}

/* Signs up, then adds the first train in the list (a running one) to the new account's trips. */
export async function addRunningTrip(page) {
  await signUp(page);
  await openSheet(page);
  await page.locator('#tab-explore').click();
  const row = page.locator('#list .row:not(:has(.stale))').first();   // a train with a recent report
  const num = (await row.getAttribute('data-id')).split('-')[0];
  await row.click();
  await page.locator('#tripBtn').click();
  await page.locator('[data-pp-add]').click();
  await expect(page.locator('#tripBtn')).toHaveText('In your trips');
  await page.locator('#back').click();
  return num;
}

/* ---------------- friends' trips on the fixture's trains ---------------- */
const TRAINS = Object.values(JSON.parse(readFileSync(path.join(fixtures, 'amtraker-trains.json'), 'utf8'))).flat();
const api = 'http://localhost:8787', headers = { Origin: 'http://localhost:4173' };
const stop = (s) => ({ code: s.code, name: s.name, at: Date.parse(s.schDep || s.schArr), tz: s.tz });
export const arrAt = (s) => Date.parse(s.arr || s.dep);
const lateBy = (s) => (arrAt(s) - Date.parse(s.schArr || s.schDep)) / 60000;
export const reached = (s) => s.status === 'Departed' || s.status === 'Station';
/* A trip on a fixture train, getting off at the first stop `pick` likes, on at the stop before. */
export function tripOn(pick, skip = new Set()) {
  for (const t of TRAINS) {
    if (t.provider !== 'Amtrak' || skip.has(trainKey(t))) continue;
    const st = t.stations;
    for (let j = 1; j < st.length; j++) {
      if (!pick(st[j], st[j - 1]) || Math.abs(lateBy(st[j])) > 60) continue;
      skip.add(trainKey(t));
      return { provider: t.provider, num: String(t.trainNum), date: trainKey(t).split('|')[2], route: t.routeName, from: stop(st[j - 1]), to: { ...stop(st[j]), at: Date.parse(st[j].schArr || st[j].schDep) } };
    }
  }
  throw new Error('no such trip in the fixture');
}

/* Someone else signs up, saves these trips and asks to be friends with \`me\`. Returns the saved trips. */
export async function friendWithTrips(page, me, name, trips) {
  const { token } = await (await page.request.post(api + '/v1/auth/signup', { headers, data: { email: name + '@example.com', password: 'zephyr-to-emeryville', username: name } })).json();
  const auth = { ...headers, Authorization: 'Bearer ' + token };
  const saved = [];
  for (const t of trips) {
    const r = await page.request.post(api + '/v1/me/trips', { headers: auth, data: t });
    expect(r.status()).toBe(201);
    saved.push((await r.json()).trip);
  }
  await page.request.post(api + '/v1/me/friends', { headers: auth, data: { username: me } });
  return saved;
}

