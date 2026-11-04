import { spawn, spawnSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, relative, isAbsolute } from "node:path";

const root = fileURLToPath(new URL("../../", import.meta.url));
const dataRoot = resolve(root, "cms/.data");
const wrangler = resolve(root, "node_modules/wrangler/bin/wrangler.js");
const next = resolve(root, "node_modules/next/dist/bin/next");
const config = resolve(root, "cms/wrangler.d1-local.jsonc");
const cmsPort = process.env.CMS_LOCAL_PORT ?? "3100";
const d1Port = process.env.CMS_D1_PORT ?? "3199";
const state = resolve(process.env.CMS_D1_STATE_DIR ?? resolve(dataRoot, "d1-cms"));
const legacyPath = resolve(process.env.CMS_LEGACY_DB_PATH ?? resolve(dataRoot, "editorial.sqlite"));
const origin = `http://127.0.0.1:${cmsPort}`;
const d1Url = `http://127.0.0.1:${d1Port}`;

for (const port of [cmsPort, d1Port]) {
  if (!/^\d{2,5}$/.test(port) || Number(port) > 65535) throw new Error("Puerto local inválido.");
}
const stateRelative = relative(dataRoot, state);
if (!stateRelative || stateRelative.startsWith("..") || isAbsolute(stateRelative)) {
  throw new Error("El estado D1 debe estar dentro de cms/.data.");
}
const legacyRelative = relative(dataRoot, legacyPath);
if (!legacyRelative || legacyRelative.startsWith("..") || isAbsolute(legacyRelative)) {
  throw new Error("El respaldo SQLite debe estar dentro de cms/.data.");
}
mkdirSync(state, { recursive: true });
const localEnv = {
  ...process.env,
  XDG_CONFIG_HOME: resolve(state, "xdg"),
  WRANGLER_SEND_METRICS: "false",
  CI: "1",
  NEXT_TELEMETRY_DISABLED: "1",
};

const migration = spawnSync(process.execPath, [wrangler, "d1", "migrations", "apply", "poqata-cms-local-test", "--local", "--config", config, "--persist-to", state], {
  cwd: root, env: localEnv, encoding: "utf8", windowsHide: true, timeout: 60000,
});
if (migration.status !== 0) throw new Error("La migración D1 local falló:\n" + migration.stdout + migration.stderr);
process.stdout.write(migration.stdout);

const worker = spawn(process.execPath, [wrangler, "dev", "--local", "--ip", "127.0.0.1", "--port", d1Port, "--config", config, "--persist-to", state, "--var", `CMS_ORIGIN:${origin}`, "--log-level", "error", "--show-interactive-dev-session=false"], {
  cwd: root, env: localEnv, stdio: ["ignore", "inherit", "inherit"], windowsHide: true,
});
let cms;
let stopping = false;

function stopChild(child) {
  if (!child || child.exitCode !== null || !child.pid) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true });
  else child.kill();
}
function stop() {
  if (stopping) return;
  stopping = true;
  stopChild(cms);
  stopChild(worker);
}
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => { stop(); process.exitCode = 0; });
worker.on("exit", (code) => { if (!stopping) { console.error("D1 local terminó inesperadamente."); stop(); process.exitCode = code ?? 1; } });

async function workerRequest(path, init = {}) {
  return fetch(d1Url + path, {
    ...init,
    headers: { Origin: origin, "X-Poqata-Local-CMS": "1", ...init.headers },
    signal: AbortSignal.timeout(3000),
  });
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (worker.exitCode !== null) throw new Error("El Worker D1 local no inició.");
    try {
      const response = await workerRequest("/draft?pageKey=inicio&fieldKey=hero_support");
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise((done) => setTimeout(done, 300));
  }
  if (!ready) throw new Error("El Worker D1 local no respondió en loopback.");

  if (process.env.CMS_IMPORT_NODE_DB !== "0") {
    let rows = [];
    if (existsSync(legacyPath)) {
      const db = new DatabaseSync(legacyPath, { readOnly: true });
      try { rows = db.prepare("SELECT page_key, field_key, draft_content, draft_version, updated_at FROM editorial_texts").all(); }
      finally { db.close(); }
    }
    const imported = await workerRequest("/import", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rows }),
    });
    if (!imported.ok) throw new Error("No se pudo importar el respaldo SQLite local a D1.");
    const result = await imported.json();
    if (result.imported) console.log(`Se importaron ${result.imported} borradores de SQLite a D1 local.`);
  }

  const cmsEnv = {
    ...localEnv,
    CMS_LOCAL_ONLY: "1",
    CMS_DRAFT_BACKEND: "d1",
    CMS_D1_URL: d1Url,
    CMS_LOCAL_PORT: cmsPort,
  };
  delete cmsEnv.CMS_LOCAL_DB_PATH;
  cms = spawn(process.execPath, [next, "dev", "cms", "-H", "127.0.0.1", "-p", cmsPort], {
    cwd: root, env: cmsEnv, stdio: "inherit", windowsHide: true,
  });
  cms.on("exit", (code) => { if (!stopping) { stop(); process.exitCode = code ?? 1; } });
  console.log(`CMS local con D1: ${origin}`);
} catch (error) {
  console.error(error);
  stop();
  process.exitCode = 1;
}
