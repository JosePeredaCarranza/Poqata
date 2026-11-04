-- An approved copy is immutable even when the draft advances later.
CREATE TABLE IF NOT EXISTS editorial_approvals (
  page_key TEXT NOT NULL,
  field_key TEXT NOT NULL,
  source_version INTEGER NOT NULL CHECK (source_version > 0),
  public_content TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  approved_at TEXT NOT NULL,
  PRIMARY KEY (page_key, field_key, source_version)
);

CREATE TABLE IF NOT EXISTS local_imports (
  import_key TEXT PRIMARY KEY,
  completed_at TEXT NOT NULL
);
