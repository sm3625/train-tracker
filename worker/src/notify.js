/* Pushed trip alerts: when a train in someone's saved trips runs late, is cancelled or catches up, a push
   notification goes to their phone, with the app closed. For people who turned on "Alerts for my trips" in the app,
   which registers the phone with the worker (devices), and only when the worker can push (push.js).

   It rides on the delay recorder (recordDelays() in index.js): each read of a source hands its trains here, and the
   same rules the app uses for its notifications (alerts.js evaluate()) decide what's worth saying. What they last saw
   of each trip is kept in the database (trip_alerts), so one delay is pushed once, and again only when it changes by
   delayStepMin. The recorder reads a source with watched trips every 5 minutes, so a push comes within about that of
   the feed reporting the delay. */
import { snapshot, evaluate } from './alerts.js';
import { trainKey } from './delays.js';
import { AGENCIES } from './agencies.js';

export const NOTIFY = {
  leadMs: 3 * 3600000,        // watch a trip from this long before it leaves …
  graceMs: 12 * 3600000,      // … until this long after its timetabled arrival (a very late train; the rules stop
                              // once it has actually arrived)
  longestMs: 4 * 86400000,    // the longest trip there is (Amtrak's long-distance trains run up to about 3 days)
};

/* The recorder source that reads a provider's trains: a railroad id from agencies.js, else Amtraker. */
const SOURCE = new Map(AGENCIES.map((a) => [a.provider, a.id]));
export const sourceOf = (provider) => SOURCE.get(provider) || 'amtraker';

/* The saved trips with alerts on that are worth watching now: leaving soon, or under way. */
export async function watchedTrips(store, now, n = NOTIFY) {
  const trips = await store.listAlertTrips(now - n.longestMs, now + n.leadMs, now);
  return trips.filter((t) => t.data && t.data.to && t.data.to.at + n.graceMs >= now);
}

/* A train in Amtraker's shape, as alerts.js snapshot() wants it. */
function forRules(t) {
  const stops = Array.isArray(t.stations) ? t.stations : [];
  let lastIdx = -1;
  stops.forEach((s, i) => { if (s.status === 'Departed') lastIdx = i; });
  const reportedAt = Date.parse(t.lastValTS);
  return { stops, lastIdx, cancelled: t.trainState === 'Cancelled', reportedAt: isNaN(reportedAt) ? null : reportedAt };
}

/* A saved trip as alerts.js takes it. */
const asTrip = (t) => ({ id: t.id, provider: t.provider, num: t.num, date: t.date, route: t.data.route, from: t.data.from, to: t.data.to });

/* One source's trains against the watched trips it carries. Pushes what's new to each of the owner's phones and
   keeps each trip's state. A trip whose push fails keeps its old state, so the next read tries again. Phones the push
   service has forgotten are dropped. Returns how many pushes went. */
export async function pushTripAlerts({ store, pusher, trips, trains, now, canSend = () => true }) {
  if (!trips.length) return 0;
  const live = new Map();
  for (const t of trains) { const k = trainKey(t); if (k) live.set(k, t); }
  let sent = 0;
  for (const saved of trips) {
    const train = live.get(`${saved.provider}|${saved.num}|${saved.date}`);
    if (!train) continue;
    const trip = asTrip(saved);
    const snap = snapshot(forRules(train), trip);
    if (!snap || !snap.found) continue;
    const { events, state } = evaluate(trip, saved.alertState || undefined, snap, now);
    let ok = true;
    for (const e of events) {
      const note = { title: e.title, body: e.body, data: { trip: trip.id, kind: e.kind }, collapseId: e.key, threadId: trip.id };
      let reached = false, failed = false;
      for (const device of saved.devices || []) {
        if (!canSend()) { failed = true; break; }
        try {
          const r = await pusher.send(device, note);
          if (r.status === 'gone') { await store.dropDevice(device.token); continue; }
          if (r.env && r.env !== device.env) { await store.setDeviceEnv(device.token, r.env); device.env = r.env; }
          reached = true;
          sent++;
        } catch (err) {
          console.error('trip alert push:', err.message);
          failed = true;
        }
      }
      // tried again next read only if no phone got it: one that did mustn't get it twice
      if (failed && !reached) { ok = false; break; }
    }
    if (ok && JSON.stringify(state) !== JSON.stringify(saved.alertState)) await store.saveTripAlertState(saved.id, state, now);
  }
  return sent;
}
