#!/usr/bin/env node
// Runs the worker on http://localhost:8787 with plain Node, using the keys in ../.env, and serves the site itself there
// too (../index.html at /, ../data/ at /data/): open http://localhost:8787/ to try it all locally, without a Cloudflare
// account. (Opened straight from disk, the page can't read data/, so it plans trips with the published site's
// timetables instead.) Keys stay in this process.
// Accounts are kept in .accounts-dev.sqlite here (git-ignored), through the same store code D1 uses.
// Password-reset emails aren't sent: they're printed here, link and all.
// The page served here starts signed in to a local account (@local), so trips can be saved without signing up; sign
// out and it signs back in on the next load. --no-guest leaves the page signed out.
// With --record, it also runs the delay recorder every minute, as Cloudflare's cron would, into the same database,
// and prints what each run read (npm run dev -- --record).
// With --history, it first copies the delay history the deployed recorder has written (the runs table in D1, read
// through wrangler as you) into that database, and shows trains with as few as DELAYS_MIN_TRIPS trips (default 1
// here, 8 when deployed), so the train pages' "usually" lines can be tried on a few days' history.
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import worker, { recordDelays } from './src/index.js';
import { SECRET_KEYS } from './src/agencies.js';
import { SqlStore } from './src/store/sql.js';
import { sqliteClient } from './local/sqlite-client.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const db = sqliteClient(path.join(dir, '.accounts-dev.sqlite'));
const env = {
  ALLOWED_ORIGINS: 'null',   // index.html opened as a file
  ALLOW_LOCALHOST: 'true',   // or served from http://localhost
  ACCOUNTS_STORE: new SqlStore(db),
  MAIL_PROVIDER: 'log',
  PUSH_PROVIDER: 'log',   // pushed trip alerts are printed (src/push.js)
  SMS_PROVIDER: 'log',   // phone codes are printed here, not texted
  SITE_URL: process.env.SITE_URL,   // set below to this server's own address unless given
};
try {
  for (const line of (await readFile(path.join(dir, '..', '.env'), 'utf8')).split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && SECRET_KEYS.includes(m[1])) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch { /* no .env */ }
for (const k of SECRET_KEYS) if (process.env[k]) env[k] = process.env[k];

const port = Number(process.env.PORT) || 8787;
if (!process.env.SITE_URL) env.SITE_URL = `http://localhost:${port}/`;   // this server serves the site too

/* The local account and a session for it, made fresh each start (the session lasts as the worker's do). */
let guest = null;
if (!process.argv.includes('--no-guest')) {
  const email = 'local@trackside.test', now = Date.now();
  let user = await env.ACCOUNTS_STORE.getUserByEmail(email);
  if (!user) {
    user = { id: crypto.randomUUID(), email, username: 'local', passwordHash: 'none', createdAt: now };   // no password signs in to it
    await env.ACCOUNTS_STORE.createUser(user);
  }
  const token = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
  const tokenHash = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))).toString('hex');
  await env.ACCOUNTS_STORE.createSession({ tokenHash, userId: user.id, createdAt: now, expiresAt: now + 30 * 86400000 });
  guest = { token, email, username: user.username, phone: null };
}

if (process.argv.includes('--history')) {
  console.log('Copying the delay history from D1…');
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'trackside-accounts', '--remote', '--json', '--command',
    'SELECT provider, train_num, service_date, day_type, cancelled, stops, recorded_at FROM runs'],
  { cwd: dir, maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'inherit'] });
  const rows = JSON.parse(out)[0].results;
  await db.batch(rows.map((r) => ({
    sql: `INSERT INTO runs (provider, train_num, service_date, day_type, cancelled, stops, recorded_at) VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (provider, train_num, service_date) DO UPDATE SET day_type = excluded.day_type, cancelled = excluded.cancelled,
          stops = excluded.stops, recorded_at = excluded.recorded_at`,
    params: [r.provider, r.train_num, r.service_date, r.day_type, r.cancelled, r.stops, r.recorded_at],
  })));
  env.DELAYS_MIN_TRIPS = process.env.DELAYS_MIN_TRIPS || '1';
  console.log(`  ${rows.length} trips copied; trains with ${env.DELAYS_MIN_TRIPS}+ trips show their history`);
} else if (process.env.DELAYS_MIN_TRIPS) env.DELAYS_MIN_TRIPS = process.env.DELAYS_MIN_TRIPS;
const root = path.join(dir, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json' };
/* The site: index.html, and files under data/ only. */
async function site(req, res) {
  const p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = p === '/' ? path.join(root, 'index.html') : path.normalize(path.join(root, p));
  if (file !== path.join(root, 'index.html') && !file.startsWith(path.join(root, 'data') + path.sep)) return false;
  try {
    let body = await readFile(file);
    // the page talks to this server, not the deployed worker (which only answers the published site), and skips
    // the bot check, which needs the published site's address
    if (p === '/') body = body.toString('utf8').replace(/^const FEEDS_WORKER = '[^']*';/m, `const FEEDS_WORKER = 'http://localhost:${port}';`)
      .replace(/^const TURNSTILE_SITE_KEY = '[^']*';/m, "const TURNSTILE_SITE_KEY = '';")
      // signed in to the local account unless signed in to another (a session from an earlier start is replaced)
      .replace(/^let session = store\.get\('session', null\);/m, (line) => (guest
        ? `let session = store.get('session', null);\nif (!session || session.email === ${JSON.stringify(guest.email)}) { session = ${JSON.stringify(guest)}; store.set('session', session); }`
        : line));
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
  return true;
}
createServer(async (req, res) => {
  if (req.method === 'GET' && !req.url.startsWith('/v1/') && await site(req, res)) return;
  const pending = [];
  const ctx = { waitUntil: (p) => pending.push(p) };
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const r = await worker.fetch(new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers: req.headers, body }), env, ctx);
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
  await Promise.allSettled(pending);
}).listen(port, () => {
  console.log(`Trackside on http://localhost:${port}/ (feeds at /v1/trains)`);
  for (const k of SECRET_KEYS) if (!env[k]) console.log(`  (no ${k} in ../.env: that railroad will be empty)`);
});

if (process.argv.includes('--record')) {
  const run = async () => {
    const t = performance.now();
    const done = await recordDelays(env);
    const ms = (performance.now() - t).toFixed(0);
    console.log(`[recorder] ${ms} ms wall: ${done.map((d) => d.error ? `${d.source} failed (${d.error})` : `${d.source} ${d.trains} trains, ${d.finished} finished`).join('; ') || 'nothing due'}`);
  };
  run();
  setInterval(run, 60000);
}
