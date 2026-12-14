CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stance TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  prefecture TEXT NOT NULL DEFAULT '',
  areas TEXT NOT NULL DEFAULT '[]',
  opinion TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  is_public INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON submissions(created_at);
