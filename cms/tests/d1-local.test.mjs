import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const wrangler = resolve(root, "node_modules/wrangler/bin/wrangler.js");
const config = resolve(root, "cms/wrangler.d1-local.jsonc");
const testRoot = resolve(root, "cms/.data");
const origin = "http://127.0.0.1:3199";
const localFetch = (url, init = {}) => fetch(url, {
  ...init,
  headers: { Origin: "http://127.0.0.1:3100", "X-Poqata-Local-CMS": "1", ...init.headers },
});
const pages = [
  ["inicio", "hero_support"], ["servicios", "overview"], ["desarrollo-web", "intro"],
  ["sistemas-empresariales", "intro"], ["aplicaciones-moviles", "intro"],
  ["nosotros", "intro"], ["contacto", "intro"],
];
const urlFor = (pageKey, fieldKey) => `${origin}/draft?pageKey=${pageKey}&fieldKey=${fieldKey}`;

async function start(env, statePath) {
  const child = spawn(process.execPath, [wrangler, "dev", "--local", "--ip", "127.0.0.1", "--port", "3199", "--config", config, "--persist-to", statePath, "--log-level", "error", "--show-interactive-dev-session=false"], {
    cwd: root, env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true,
  });
  let output = "";
  child.stdout.on("data", (data) => { output += data; });
  child.stderr.on("data", (data) => { output += data; });
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error("Wrangler local terminó: " + output);
    try {
      const response = await localFetch(urlFor("inicio", "hero_support"), { signal: AbortSignal.timeout(1500) });
      if (response.ok) return child;
    } catch {}
    await new Promise((done) => setTimeout(done, 300));
  }
  child.kill();
  throw new Error("D1 local no respondió: " + output);
}

async function stop(child) {
  if (child.exitCode !== null) return;
  const exit = new Promise((done) => child.once("exit", done));
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true });
  } else child.kill();
  await Promise.race([exit, new Promise((done) => setTimeout(done, 5000))]);
}

test("el esquema y repositorio funcionan con D1 local de Wrangler", { timeout: 120000 }, async () => {
  mkdirSync(testRoot, { recursive: true });
  const folder = mkdtempSync(join(testRoot, "d1-test-"));
  const statePath = join(folder, "state");
  const env = { ...process.env, XDG_CONFIG_HOME: join(folder, "xdg"), WRANGLER_SEND_METRICS: "false", CI: "1" };
  let child;
  try {
    const migration = spawnSync(process.execPath, [wrangler, "d1", "migrations", "apply", "poqata-cms-local-test", "--local", "--config", config, "--persist-to", statePath], {
      cwd: root, env, encoding: "utf8", timeout: 60000, windowsHide: true,
    });
    assert.equal(migration.status, 0, migration.stdout + migration.stderr);
    assert.match(migration.stdout, /0001_editorial_texts\.sql/);
    assert.match(migration.stdout, /0002_approved_revisions\.sql/);

    child = await start(env, statePath);
    const saved = new Map();
    for (const [pageKey, fieldKey] of pages) {
      const before = await (await localFetch(urlFor(pageKey, fieldKey))).json();
      assert.equal(before.version, 0);
      const content = `  D1 local ${pageKey} ñ <script>  `;
      const response = await localFetch(`${origin}/draft`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageKey, fieldKey, content, expectedVersion: 0 }),
      });
      assert.equal(response.status, 200, pageKey);
      const result = await response.json();
      assert.equal(result.content, content);
      assert.equal(result.version, 1);
      saved.set(pageKey, result);
    }

    const stale = await localFetch(`${origin}/draft`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageKey: "servicios", fieldKey: "overview", content: "No debe sobrescribir", expectedVersion: 0 }),
    });
    assert.equal(stale.status, 409);
    assert.equal((await stale.json()).current.content, saved.get("servicios").content);

    const update = await localFetch(`${origin}/draft`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageKey: "servicios", fieldKey: "overview", content: "Segunda revisión exacta", expectedVersion: 1 }),
    });
    assert.equal(update.status, 200);
    assert.equal((await update.json()).version, 2);

    const staleUpdate = await localFetch(`${origin}/draft`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageKey: "servicios", fieldKey: "overview", content: "No debe sobrescribir", expectedVersion: 1 }),
    });
    assert.equal(staleUpdate.status, 409);
    assert.equal((await staleUpdate.json()).current.version, 2);

    const invalid = await localFetch(`${origin}/draft`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageKey: "servicios", fieldKey: "name", content: "Alteración", expectedVersion: 0 }),
    });
    assert.equal(invalid.status, 400);

    await stop(child);
    child = await start(env, statePath);
    for (const [pageKey, fieldKey] of pages) {
      const recovered = await (await localFetch(urlFor(pageKey, fieldKey))).json();
      assert.equal(recovered.content, pageKey === "servicios" ? "Segunda revisión exacta" : saved.get(pageKey).content);
      assert.equal(recovered.version, pageKey === "servicios" ? 2 : 1);
    }
  } finally {
    if (child) await stop(child);
  }
});
