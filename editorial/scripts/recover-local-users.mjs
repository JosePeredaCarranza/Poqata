import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
} from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { getPlatformProxy } from "wrangler";

const editorial = fileURLToPath(new URL("../", import.meta.url));
const dataRoot = resolve(editorial, ".data");
const requiredColumns = ["id", "email", "role", "salt", "hash"];

function payloadDatabase(folder) {
  if (!existsSync(folder)) return null;
  const candidates = [];
  for (const name of readdirSync(folder)) {
    if (!name.endsWith(".sqlite") || name === "metadata.sqlite") continue;
    const path = join(folder, name);
    const db = new DatabaseSync(path, { readOnly: true });
    try {
      const columns = db
        .prepare("PRAGMA table_info(users)")
        .all()
        .map((column) => column.name);
      if (requiredColumns.every((column) => columns.includes(column)))
        candidates.push({ path, columns });
    } finally {
      db.close();
    }
  }
  if (candidates.length > 1)
    throw new Error(
      "Hay varias bases editoriales locales. Revisa su origen antes de recuperar usuarios.",
    );
  return candidates[0] || null;
}

// One-time bridge from the initial getPlatformProxy layout to Wrangler's v3 layout.
// Only native user records are copied; current content, sessions and migrations stay intact.
export async function recoverLocalUsers(
  stateRoot = process.env.POQATA_PAYLOAD_STATE_DIR ||
    join(dataRoot, "cloudflare"),
) {
  const state = resolve(stateRoot);
  const part = relative(dataRoot, state);
  if (!part || part.startsWith("..") || isAbsolute(part))
    throw new Error(
      "La recuperación solo admite estado dentro de editorial/.data.",
    );
  if (!existsSync(state)) return { recovered: 0 };
  const resolvedPart = relative(realpathSync(dataRoot), realpathSync(state));
  if (resolvedPart.startsWith("..") || isAbsolute(resolvedPart))
    throw new Error("El estado editorial apunta fuera del directorio local.");
  const source = payloadDatabase(join(state, "d1/miniflare-D1DatabaseObject"));
  if (!source) return { recovered: 0 };
  const old = new DatabaseSync(source.path, { readOnly: true });
  let current;
  try {
    const users = old.prepare("SELECT * FROM users ORDER BY id").all();
    if (!users.length) return { recovered: 0 };
    const target = payloadDatabase(
      join(state, "v3/d1/miniflare-D1DatabaseObject"),
    );
    if (!target)
      throw new Error(
        "Existe una cuenta en el estado anterior. Inicializa el esquema D1 local antes de recuperar; no crees otra cuenta.",
      );
    current = new DatabaseSync(target.path, { readOnly: true });
    if (current.prepare("SELECT count(*) AS count FROM users").get().count)
      return { recovered: 0 };
    if (
      source.columns.some(
        (column) =>
          !target.columns.includes(column) ||
          !/^[a-z_][a-z0-9_]*$/.test(column),
      )
    )
      throw new Error(
        "El esquema de usuarios requiere revisión antes de recuperar.",
      );
    if (users.some((user) => !user.hash || !user.salt))
      throw new Error(
        "Una cuenta anterior no tiene credenciales nativas completas.",
      );
    const recoveryRoot = join(state, "recovery");
    mkdirSync(recoveryRoot, { recursive: true });
    const backupFolder = mkdtempSync(join(recoveryRoot, "users-"));
    await backup(old, join(backupFolder, "previous-state.sqlite"));
    await backup(current, join(backupFolder, "current-state.sqlite"));
    current.close();
    current = null;
    const cloudflare = await getPlatformProxy({
      configPath: join(editorial, "wrangler.jsonc"),
      remoteBindings: false,
      persist: { path: join(state, "v3") },
    });
    try {
      const columns = source.columns.map((column) => `"${column}"`).join(",");
      const values = source.columns
        .map((column) => `json_extract(value, '$.${column}')`)
        .join(",");
      // A single statement is atomic and refuses to insert if an account appeared meanwhile.
      const result = await cloudflare.env.D1.prepare(
        `INSERT INTO users (${columns}) SELECT ${values} FROM json_each(?) WHERE NOT EXISTS (SELECT 1 FROM users)`,
      )
        .bind(JSON.stringify(users))
        .run();
      if (result.meta.changes !== users.length)
        throw new Error(
          "La base actual cambió durante la recuperación. No se sobrescribió ningún usuario.",
        );
      const { results } = await cloudflare.env.D1.prepare(
        "SELECT id, hash, salt FROM users ORDER BY id",
      ).all();
      if (
        users.some(
          (user, index) =>
            user.id !== results[index]?.id ||
            user.hash !== results[index]?.hash ||
            user.salt !== results[index]?.salt,
        )
      )
        throw new Error(
          "No se pudo verificar la recuperación de las credenciales.",
        );
      console.log(
        `Recuperados ${users.length} usuario(s) existentes. Respaldo privado: ${relative(editorial, backupFolder)}`,
      );
      return { recovered: users.length, backupFolder };
    } finally {
      await cloudflare.dispose();
    }
  } finally {
    current?.close();
    old.close();
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    await recoverLocalUsers();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
