-- Portable SQLite/D1 draft storage. Publishing is intentionally absent.
CREATE TABLE IF NOT EXISTS editorial_texts (
  page_key TEXT NOT NULL,
  field_key TEXT NOT NULL,
  draft_content TEXT NOT NULL,
  draft_version INTEGER NOT NULL CHECK (draft_version > 0),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (page_key, field_key)
);
