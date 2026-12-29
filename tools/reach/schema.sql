-- Dedicated Cloudflare D1 binding REACH. No student or publisher tables.
CREATE TABLE IF NOT EXISTS reach (
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  india INTEGER NOT NULL,
  kind TEXT NOT NULL,
  page TEXT NOT NULL,
  run TEXT NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1,
  finished INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(day,visitor,kind,page,run)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS reach_limit(day TEXT PRIMARY KEY, events INTEGER NOT NULL);
