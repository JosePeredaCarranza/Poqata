import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const dbPath = fileURLToPath(new URL("../.data/editorial.sqlite", import.meta.url));
const migrationPath = fileURLToPath(new URL("../migrations/0001_editorial_texts.sql", import.meta.url));

export function migrate(path = dbPath) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  try {
    const version = Number(db.prepare("PRAGMA user_version").get().user_version);
    if (version > 1) throw new Error("La base local usa una versión de esquema posterior.");
    if (version === 0) {
      db.exec("BEGIN IMMEDIATE");
      try {
        db.exec(readFileSync(migrationPath, "utf8"));
        db.exec("PRAGMA user_version = 1");
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    }
  } finally {
    db.close();
  }
  return path;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  console.log("Migración local lista: " + migrate());
}
