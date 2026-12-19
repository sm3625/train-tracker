-- Pushes to friends when someone's trip reaches their stop (src/notify.js pushFriendArrivals).

-- Trips whose arrival friends have been told about (or that no longer need telling: cancelled, or found long after
-- they arrived), so each is pushed once. Deleted with the trip or the account.
CREATE TABLE IF NOT EXISTS friend_arrivals (
  trip_id TEXT PRIMARY KEY,
  at      INTEGER NOT NULL
);

-- Phones that turned off friends' arrivals. On by default for every phone registered for trip alerts; a row here
-- turns it off. Deleted with the device.
CREATE TABLE IF NOT EXISTS friend_alerts_off (
  token TEXT PRIMARY KEY
);
