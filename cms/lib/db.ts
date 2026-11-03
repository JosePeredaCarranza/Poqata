import { DatabaseSync } from "node:sqlite";
import { INSERT_DRAFT, SELECT_DRAFT, UPDATE_DRAFT, type DraftRepository, type DraftRow } from "./draft-repository";

function withDb<T>(action: (db: DatabaseSync) => T): T {
  const path = process.env.CMS_LOCAL_DB_PATH;
  if (process.env.NODE_ENV !== "development" || process.env.CMS_LOCAL_ONLY !== "1" || !path) {
    throw new Error("La base editorial solo se habilita en desarrollo local.");
  }
  const db = new DatabaseSync(path);
  try { return action(db); }
  finally { db.close(); }
}

export function nodeSqliteRepository(): DraftRepository {
  return {
    async find(pageKey, fieldKey) {
      return withDb((db) => (db.prepare(SELECT_DRAFT).get(pageKey, fieldKey) as DraftRow | undefined) ?? null);
    },
    async insert(pageKey, fieldKey, content, updatedAt) {
      return withDb((db) => db.prepare(INSERT_DRAFT).run(pageKey, fieldKey, content, updatedAt).changes === 1);
    },
    async update(pageKey, fieldKey, content, expectedVersion, updatedAt) {
      return withDb((db) => db.prepare(UPDATE_DRAFT).run(content, updatedAt, pageKey, fieldKey, expectedVersion).changes === 1);
    },
  };
}
