import { DatabaseSync } from "node:sqlite";
import { HOME_FIELD, type Draft } from "./editorial";

type DraftRow = {
  page_key: string;
  field_key: string;
  draft_content: string;
  draft_version: number;
  updated_at: string;
};

function openDb() {
  const path = process.env.CMS_LOCAL_DB_PATH;
  if (process.env.NODE_ENV !== "development" || process.env.CMS_LOCAL_ONLY !== "1" || !path) {
    throw new Error("La base editorial solo se habilita en desarrollo local.");
  }
  return new DatabaseSync(path);
}

export function getHomeDraft(): Draft {
  const db = openDb();
  try {
    const row = db.prepare(
      "SELECT page_key, field_key, draft_content, draft_version, updated_at FROM editorial_texts WHERE page_key = ? AND field_key = ?",
    ).get(HOME_FIELD.pageKey, HOME_FIELD.fieldKey) as DraftRow | undefined;
    if (!row) return {
      pageKey: HOME_FIELD.pageKey, fieldKey: HOME_FIELD.fieldKey,
      content: HOME_FIELD.initialContent, version: 0, updatedAt: null,
    };
    return {
      pageKey: row.page_key, fieldKey: row.field_key, content: row.draft_content,
      version: row.draft_version, updatedAt: row.updated_at,
    };
  } finally {
    db.close();
  }
}

export function saveHomeDraft(content: string, expectedVersion: number): Draft | null {
  const db = openDb();
  try {
    const now = new Date().toISOString();
    if (expectedVersion === 0) {
      try {
        db.prepare(
          "INSERT INTO editorial_texts (page_key, field_key, draft_content, draft_version, updated_at) VALUES (?, ?, ?, 1, ?)",
        ).run(HOME_FIELD.pageKey, HOME_FIELD.fieldKey, content, now);
      } catch (error) {
        if (String(error).includes("UNIQUE constraint failed")) return null;
        throw error;
      }
    } else {
      const result = db.prepare(
        "UPDATE editorial_texts SET draft_content = ?, draft_version = draft_version + 1, updated_at = ? WHERE page_key = ? AND field_key = ? AND draft_version = ?",
      ).run(content, now, HOME_FIELD.pageKey, HOME_FIELD.fieldKey, expectedVersion);
      if (result.changes !== 1) return null;
    }
    return {
      pageKey: HOME_FIELD.pageKey, fieldKey: HOME_FIELD.fieldKey,
      content, version: expectedVersion + 1, updatedAt: now,
    };
  } finally {
    db.close();
  }
}
