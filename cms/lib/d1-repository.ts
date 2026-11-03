import { INSERT_DRAFT, SELECT_DRAFT, UPDATE_DRAFT, type DraftRepository, type DraftRow } from "./draft-repository";

// Minimal binding contract used here; Wrangler supplies the D1Database at runtime.
export interface D1DatabaseBinding {
  prepare(query: string): {
    bind(...values: (string | number)[]): {
      first<T>(): Promise<T | null>;
      run(): Promise<{ meta: { changes: number } }>;
    };
  };
}

export function d1Repository(db: D1DatabaseBinding): DraftRepository {
  return {
    async find(pageKey, fieldKey) {
      return db.prepare(SELECT_DRAFT).bind(pageKey, fieldKey).first<DraftRow>();
    },
    async insert(pageKey, fieldKey, content, updatedAt) {
      return (await db.prepare(INSERT_DRAFT).bind(pageKey, fieldKey, content, updatedAt).run()).meta.changes === 1;
    },
    async update(pageKey, fieldKey, content, expectedVersion, updatedAt) {
      return (await db.prepare(UPDATE_DRAFT).bind(content, updatedAt, pageKey, fieldKey, expectedVersion).run()).meta.changes === 1;
    },
  };
}
