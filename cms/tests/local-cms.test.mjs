import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { migrate } from "../scripts/migrate.mjs";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const nextBin = resolve(projectRoot, "node_modules/next/dist/bin/next");
const origin = "http://127.0.0.1:3100";

async function start(dbPath) {
  const child = spawn(process.execPath, [nextBin, "dev", "cms", "-H", "127.0.0.1", "-p", "3100"], {
    cwd: projectRoot,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, CMS_LOCAL_ONLY: "1", CMS_LOCAL_DB_PATH: dbPath, NEXT_TELEMETRY_DISABLED: "1" },
  });
  let output = "";
  child.stdout.on("data", (chunk) => { output += chunk; });
  child.stderr.on("data", (chunk) => { output += chunk; });
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error("El CMS no inició: " + output);
    try {
      const response = await fetch(origin + "/api/drafts", { signal: AbortSignal.timeout(1500) });
      if (response.ok) return child;
    } catch {}
    await new Promise((done) => setTimeout(done, 300));
  }
  child.kill();
  throw new Error("No respondió el CMS local: " + output);
}

async function stop(child) {
  if (child.exitCode !== null) return;
  const exit = new Promise((done) => child.once("exit", done));
  child.kill();
  await Promise.race([exit, new Promise((done) => setTimeout(done, 5000))]);
}

test("borrador local persiste tras reinicio, valida, detecta conflicto y no llega al sitio público", { timeout: 90000 }, async () => {
  const folder = mkdtempSync(join(tmpdir(), "poqata-cms-test-"));
  const dbPath = join(folder, "editorial.sqlite");
  migrate(dbPath);
  let child;
  const content = "  Borrador privado de prueba <script>alert(1)</script>  ";
  try {
    child = await start(dbPath);
    const first = await (await fetch(origin + "/api/drafts")).json();
    assert.equal(first.version, 0);
    assert.equal(first.pageKey, "inicio");

    const forbidden = await fetch(origin + "/api/drafts", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageKey: "inicio", fieldKey: "hero_support", content, expectedVersion: 0 }),
    });
    assert.equal(forbidden.status, 403, "No se acepta escritura sin Origin local");

    const invalid = await fetch(origin + "/api/drafts", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ pageKey: "inicio", fieldKey: "hero_support", content: "", expectedVersion: 0 }),
    });
    assert.equal(invalid.status, 400);

    const save = await fetch(origin + "/api/drafts", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ pageKey: "inicio", fieldKey: "hero_support", content, expectedVersion: 0 }),
    });
    assert.equal(save.status, 200);
    const savedDraft = await save.json();
    assert.equal(savedDraft.version, 1);

    const conflict = await fetch(origin + "/api/drafts", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ pageKey: "inicio", fieldKey: "hero_support", content: "Revisión antigua", expectedVersion: 0 }),
    });
    assert.equal(conflict.status, 409);
    assert.equal((await conflict.json()).current.content, content);

    const preview = await (await fetch(origin + "/textos/inicio/vista-previa")).text();
    assert.match(preview, /Borrador privado de prueba/);
    assert.match(preview, /&lt;script&gt;/);
    assert.doesNotMatch(preview, /<script>alert\(1\)<\/script>/);

    await stop(child);
    child = await start(dbPath);
    const recovered = await (await fetch(origin + "/api/drafts")).json();
    assert.equal(recovered.content, content);
    assert.equal(recovered.version, 1);
    assert.equal(recovered.updatedAt, savedDraft.updatedAt);

    const publicHtml = readFileSync(join(projectRoot, "out", "index.html"), "utf8");
    assert.ok(!publicHtml.includes("Borrador privado de prueba"));
    assert.ok(!publicHtml.includes("cms/.data"));
  } finally {
    if (child) await stop(child);
    rmSync(folder, { recursive: true, force: true });
  }
});
