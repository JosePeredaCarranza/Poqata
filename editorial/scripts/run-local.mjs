// Ejecuta un script con la API local de Payload sobre el estado D1/R2 local.
// Uso: node scripts/run-local.mjs <script.ts> [argumentos]
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
const state = resolve(process.env.POQATA_PAYLOAD_STATE_DIR || ".data/cloudflare");
const part = relative(resolve(".data"), state);
if (!part || part.startsWith("..") || isAbsolute(part))
  throw new Error("Solo se admite estado local dentro de editorial/.data.");
if (!existsSync(".dev.vars"))
  throw new Error("Falta .dev.vars: inicia una vez con npm run cms:dev.");
process.loadEnvFile(".dev.vars");
const [script, ...args] = process.argv.slice(2);
if (!script) throw new Error("Indica el script a ejecutar.");
const result = spawnSync(
  process.execPath,
  [resolve("node_modules/payload/bin.js"), "run", script, ...args],
  {
    cwd: root,
    env: { ...process.env, POQATA_PAYLOAD_STATE_DIR: state, WRANGLER_SEND_METRICS: "false" },
    stdio: "inherit",
    windowsHide: true,
    timeout: 300000,
  },
);
process.exitCode = result.status ?? 1;
