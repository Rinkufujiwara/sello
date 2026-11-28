-- Register of the official blank forms kept in R2. Public documents only; no user data is ever stored.
CREATE TABLE IF NOT EXISTS forms (
  id TEXT PRIMARY KEY,           -- e.g. es-visado-nacional
  title TEXT NOT NULL,
  country TEXT NOT NULL,
  r2_key TEXT NOT NULL,          -- key in the sello-forms bucket
  source_url TEXT NOT NULL,      -- the official page it was downloaded from
  fetched_at TEXT NOT NULL,      -- ISO date
  sha256 TEXT NOT NULL,
  bytes INTEGER NOT NULL
);
