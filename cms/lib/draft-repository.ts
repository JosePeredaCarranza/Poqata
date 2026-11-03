import { getField, type Draft } from "./editorial";

export type DraftRow = {
  page_key: string;
  field_key: string;
  draft_content: string;
  draft_version: number;
  updated_at: string;
};

export interface DraftRepository {
  find(pageKey: string, fieldKey: string): Promise<DraftRow | null>;
  insert(pageKey: string, fieldKey: string, content: string, updatedAt: string): Promise<boolean>;
  update(pageKey: string, fieldKey: string, content: string, expectedVersion: number, updatedAt: string): Promise<boolean>;
}

// These statements are executed unchanged by the Node SQLite and D1 adapters.
export const SELECT_DRAFT = "SELECT page_key, field_key, draft_content, draft_version, updated_at FROM editorial_texts WHERE page_key = ? AND field_key = ?";
export const INSERT_DRAFT = "INSERT OR IGNORE INTO editorial_texts (page_key, field_key, draft_content, draft_version, updated_at) VALUES (?, ?, ?, 1, ?)";
export const UPDATE_DRAFT = "UPDATE editorial_texts SET draft_content = ?, draft_version = draft_version + 1, updated_at = ? WHERE page_key = ? AND field_key = ? AND draft_version = ?";

export async function readDraft(repository: DraftRepository, pageKey: string, fieldKey: string): Promise<Draft> {
  const page = getField(pageKey, fieldKey);
  if (!page) throw new Error("Página o campo no admitido.");
  const row = await repository.find(pageKey, fieldKey);
  return row ? {
    pageKey: row.page_key, fieldKey: row.field_key, content: row.draft_content,
    version: row.draft_version, updatedAt: row.updated_at,
  } : {
    pageKey, fieldKey, content: page.field.initialContent, version: 0, updatedAt: null,
  };
}

export async function writeDraft(repository: DraftRepository, pageKey: string, fieldKey: string, content: string, expectedVersion: number): Promise<Draft | null> {
  if (!getField(pageKey, fieldKey)) throw new Error("Página o campo no admitido.");
  const updatedAt = new Date().toISOString();
  const saved = expectedVersion === 0
    ? await repository.insert(pageKey, fieldKey, content, updatedAt)
    : await repository.update(pageKey, fieldKey, content, expectedVersion, updatedAt);
  return saved ? { pageKey, fieldKey, content, version: expectedVersion + 1, updatedAt } : null;
}
