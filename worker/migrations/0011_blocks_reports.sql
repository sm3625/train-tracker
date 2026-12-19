-- Blocking and reporting people (App Store guideline 1.2). Blocking removes any friendship between the two and
-- keeps them from asking again or seeing each other. Reports are kept for the operator to read; nothing is shown to
-- the person reported. Both are deleted with either account.
-- Read reports with: npx wrangler d1 execute trackside-accounts --remote --command "SELECT r.*, p.username AS reported FROM reports r LEFT JOIN profiles p ON p.user_id = r.reported_id ORDER BY r.created_at DESC"
CREATE TABLE IF NOT EXISTS blocks (
  blocker_id TEXT NOT NULL,
  blocked_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (blocker_id, blocked_id)
);
CREATE INDEX IF NOT EXISTS blocks_blocked ON blocks (blocked_id);

CREATE TABLE IF NOT EXISTS reports (
  id          TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL,
  reported_id TEXT NOT NULL,
  reason      TEXT NOT NULL,                 -- 'spam', 'harassment', 'username' or 'other'
  details     TEXT,                          -- what the reporter wrote, if anything
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS reports_reported ON reports (reported_id);
CREATE INDEX IF NOT EXISTS reports_reporter ON reports (reporter_id);
CREATE INDEX IF NOT EXISTS reports_created ON reports (created_at);
