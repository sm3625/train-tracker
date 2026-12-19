/* Friends' trips: the timeline under Trips (after Flighty's All Flights), its filters, and connections. */
import { test, expect } from '@playwright/test';
import { openSite, openSheet, signUp, friendWithTrips, tripOn, reached, arrAt, RECORDED_AT } from './helpers.mjs';

const AT = RECORDED_AT.getTime();

test('friends\' trips: a timeline with live times, filters and connections', async ({ page }) => {
  await openSite(page);
  const me = await signUp(page);
  const used = new Set();
  const enroute = tripOn((s, prev) => !reached(s) && reached(prev) && arrAt(s) > AT, used);
  const arrived = tripOn((s) => reached(s) && AT - arrAt(s) >= 0 && AT - arrAt(s) < 20 * 60000, used);
  // the same friend's next train, from where the arrived one got in, three hours later: a connection
  const next = { provider: 'Amtrak', num: '9001', date: new Date(arrived.to.at + 3 * 3600000).toISOString().slice(0, 10), route: 'Test Connection',
    from: { ...arrived.to, at: arrived.to.at + 3 * 3600000 }, to: { ...arrived.to, code: 'ZZZ', name: 'Somewhere', at: arrived.to.at + 5 * 3600000 } };
  const later = { provider: 'Amtrak', num: '9002', date: new Date(AT + 2 * 86400000).toISOString().slice(0, 10), route: 'Test Later',
    from: { code: 'NYP', name: 'New York', at: AT + 2 * 86400000, tz: 'America/New_York' }, to: { code: 'BOS', name: 'Boston', at: AT + 2 * 86400000 + 4 * 3600000, tz: 'America/New_York' } };
  const sfx = Date.now() % 1e5;
  const ann = 'ann_lee' + sfx, ben = 'ben' + sfx;
  await friendWithTrips(page, me, ann, [arrived, next]);
  await friendWithTrips(page, me, ben, [enroute, later]);

  // accept both from the Friends dialog
  await page.locator('#friendsBtn').click();
  await page.getByRole('button', { name: 'Accept @' + ann }).click();
  await page.getByRole('button', { name: 'Accept @' + ben }).click();
  await expect(page.locator('#frPeople')).toContainText('Your friends (2)');
  await page.keyboard.press('Escape');

  await openSheet(page);
  await page.locator('#tab-track').click();
  const list = page.locator('#frList');
  await expect(list.locator('.ft-row')).toHaveCount(4);
  await expect(list.locator('.ft-row.ft-arrived')).toHaveCount(1);
  await expect(list.locator('.ft-row.ft-arrived .ft-until')).toHaveText(/arrived/i);
  await expect(list.locator('.ft-row.ft-enroute .ft-state')).toContainText('Arrives');
  await expect(list.locator('.ft-row.ft-enroute .ft-title')).toHaveText(`${enroute.from.name} to ${enroute.to.name}`);
  await expect(list.locator('.ft-conn')).toHaveText(`3h at ${arrived.to.name}`);
  await expect(list.locator('.ft-row', { hasText: 'Test Later' }).locator('.ft-until')).toHaveText(/2 days/i);
  await expect(list.locator('.ft-av').first()).toBeVisible();

  // one friend at a time, remembered
  await list.getByRole('button', { name: '@' + ben }).click();
  await expect(list.locator('.ft-row')).toHaveCount(2);
  await expect(list.locator('.ft-row .ft-who')).toHaveText(['@' + ben, '@' + ben]);
  await list.getByRole('button', { name: 'Today' }).click();
  await expect(list.locator('.ft-row', { hasText: 'Test Later' })).toHaveCount(0);
  await list.getByRole('button', { name: 'Everyone' }).click();
  await expect(list.locator('.ft-row')).toHaveCount(4);
  await page.screenshot({ path: test.info().outputPath('friends-trips.png'), fullPage: false });

  // a card opens the train
  await list.locator('.ft-row.ft-enroute .ft-card').click();
  await expect(page.locator('#tripBtn')).toBeVisible();
});
