-- Push notifications about saved trips (src/notify.js, src/push.js).

-- Phones that asked for trip alerts: one row per push token. Each is tied to the sign-in session that registered it,
-- so signing out (or the session expiring) stops its pushes without another request. Deleted with the account.
CREATE TABLE IF NOT EXISTS devices (
  token        TEXT PRIMARY KEY,               -- the APNs device token (hex)
  user_id      TEXT NOT NULL,
  session_hash TEXT NOT NULL,                  -- sessions.token_hash of the session that registered it
  platform     TEXT NOT NULL,                  -- 'ios'
  env          TEXT,                           -- 'production' or 'sandbox' once a push has found out; null until then
  created_at   INTEGER NOT NULL,
  seen_at      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS devices_user ON devices (user_id);

-- What the alert rules (src/alerts.js) last saw of each watched trip, so one delay is pushed once and not again on
-- every read. Deleted with the trip or the account.
CREATE TABLE IF NOT EXISTS trip_alerts (
  trip_id    TEXT PRIMARY KEY,
  state      TEXT NOT NULL,                    -- JSON: evaluate()'s state, { delay, cancelled, delayAt }
  updated_at INTEGER NOT NULL
);

-- The alert job looks up trips by departure time across everyone, not one person's.
CREATE INDEX IF NOT EXISTS trips_depart ON trips (depart_at);
