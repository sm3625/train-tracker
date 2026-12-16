/* Push notifications to iPhones through Apple's push service (APNs), sent straight from the worker. Each request
   carries a short token the worker signs (ES256, Web Crypto) with the APNs key from the Apple Developer account.

   A pusher is any object with:   async send(device, note) -> { status: 'sent' | 'gone', env }
     device: { token, env }        env 'production', 'sandbox', or null when not yet known
     note:   { title, body, data, collapseId, threadId }
   'gone' means the phone no longer takes pushes at that token: forget it. Anything else throws, to try again later.

   Settings (wrangler.toml [vars], the key as a Worker secret):
     PUSH_PROVIDER  "apns" (needs APNS_KEY, APNS_KEY_ID and APNS_TEAM_ID), or "log" (prints instead: testing only)
     APNS_KEY       the text of the .p8 key file (Certificates, Identifiers & Profiles > Keys, with APNs enabled)
     APNS_KEY_ID    that key's 10-character id
     APNS_TEAM_ID   the Apple Developer team id
     APNS_TOPIC     the app's bundle id; by default the one in APPLE_APP_IDS ("TEAMID.bundle.id")
     PUSHER         a pusher object handed in directly (tests)
   With none of these, pusherFor() returns null and no pushes are sent.

   Which APNs environment a token belongs to depends on how the app was built: from Xcode, sandbox; TestFlight and
   the App Store, production. The app can't tell, so a token is tried in production first and, if Apple says it
   doesn't know it there, in sandbox. The answer is kept (env), so that's once per phone. */

const HOSTS = { production: 'https://api.push.apple.com', sandbox: 'https://api.sandbox.push.apple.com' };
const TOKEN_MS = 50 * 60000;   // Apple wants a new signing token at least hourly, and no more than every 20 minutes

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlText = (s) => b64url(new TextEncoder().encode(s));

async function importKey(pem) {
  const der = Uint8Array.from(atob(String(pem).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
}

/* The signed token APNs takes in place of a certificate: { alg: ES256, kid } . { iss: team, iat }. */
export async function providerToken(key, keyId, teamId, now = Date.now()) {
  const head = b64urlText(JSON.stringify({ alg: 'ES256', kid: keyId }));
  const claims = b64urlText(JSON.stringify({ iss: teamId, iat: Math.floor(now / 1000) }));
  // Web Crypto's ECDSA signature is r and s side by side, which is what a JWT's ES256 wants
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${head}.${claims}`));
  return `${head}.${claims}.${b64url(sig)}`;
}

export function apns({ key: pem, keyId, teamId, topic }) {
  let key = null, jwt = null, madeAt = 0;
  async function bearer(fresh) {
    if (!key) key = await importKey(pem);
    if (fresh || !jwt || Date.now() - madeAt > TOKEN_MS) { madeAt = Date.now(); jwt = await providerToken(key, keyId, teamId, madeAt); }
    return jwt;
  }
  async function post(env, device, note, retried = false) {
    const payload = { aps: { alert: { title: note.title, body: note.body }, sound: 'default', ...(note.threadId ? { 'thread-id': note.threadId } : {}) }, ...(note.data || {}) };
    const res = await fetch(`${HOSTS[env]}/3/device/${encodeURIComponent(device.token)}`, {
      method: 'POST',
      headers: {
        authorization: 'bearer ' + await bearer(retried),
        'apns-topic': topic,
        'apns-push-type': 'alert',
        'apns-priority': '10',
        'apns-expiration': String(Math.floor(Date.now() / 1000) + 3600),   // an alert an hour late isn't worth having
        ...(note.collapseId ? { 'apns-collapse-id': String(note.collapseId).slice(0, 64) } : {}),
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) return 'sent';
    const reason = ((await res.json().catch(() => ({}))) || {}).reason || '';
    if (res.status === 410 || reason === 'Unregistered') return 'gone';
    if (res.status === 400 && (reason === 'BadDeviceToken' || reason === 'DeviceTokenNotForTopic')) return 'wrong';
    if (res.status === 403 && reason === 'ExpiredProviderToken' && !retried) return post(env, device, note, true);
    throw new Error(`APNs: HTTP ${res.status} ${reason}`.trim());
  }
  return {
    async send(device, note) {
      const order = device.env ? [device.env] : ['production', 'sandbox'];
      for (const env of order) {
        const r = await post(env, device, note);
        if (r === 'sent') return { status: 'sent', env };
        if (r === 'gone') return { status: 'gone', env };
      }
      return { status: 'gone', env: device.env };   // neither environment knows the token
    },
  };
}

const log = () => ({
  async send(device, note) {
    console.log(`[push] to ${String(device.token).slice(0, 8)}…: ${note.title} — ${note.body}`);
    return { status: 'sent', env: device.env || 'sandbox' };
  },
});

export function pusherFor(env) {
  if (env.PUSHER) return env.PUSHER;
  const kind = String(env.PUSH_PROVIDER || '').toLowerCase();
  if (kind === 'log') return log();
  if (kind !== 'apns' || !env.APNS_KEY || !env.APNS_KEY_ID || !env.APNS_TEAM_ID) return null;
  const topic = env.APNS_TOPIC || String(env.APPLE_APP_IDS || '').split(',')[0].trim().replace(/^[A-Z0-9]+\./, '');
  return topic ? apns({ key: env.APNS_KEY, keyId: env.APNS_KEY_ID, teamId: env.APNS_TEAM_ID, topic }) : null;
}
