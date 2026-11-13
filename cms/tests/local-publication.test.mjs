import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { migrate } from "../scripts/migrate.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const dataRoot = resolve(root, "cms/.data");
const next = resolve(root, "node_modules/next/dist/bin/next");
const startScript = resolve(root, "cms/scripts/start.mjs");
const approveScript = resolve(root, "cms/scripts/approve-local.mjs");
const buildScript = resolve(root, "cms/scripts/build-public-local.mjs");
const cmsOrigin = "http://127.0.0.1:3210";
const digest = (value) => createHash("sha256").update(value).digest("hex");

function cli(script, args, env, timeout = 120000) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: root, env, encoding: "utf8", timeout, windowsHide: true,
  });
}

async function start(env) {
  const child = spawn(process.execPath, [startScript], {
    cwd: root, env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true,
  });
  let output = "";
  child.stdout.on("data", (chunk) => { output += chunk; });
  child.stderr.on("data", (chunk) => { output += chunk; });
  for (let attempt = 0; attempt < 150; attempt++) {
    if (child.exitCode !== null) throw new Error("El CMS D1 terminó: " + output);
    try {
      const response = await fetch(`${cmsOrigin}/api/drafts?pageKey=inicio&fieldKey=hero_support`, { signal: AbortSignal.timeout(1500) });
      if (response.ok) return child;
    } catch {}
    await new Promise((done) => setTimeout(done, 300));
  }
  child.kill();
  throw new Error("El CMS D1 no respondió: " + output);
}

async function stop(child) {
  if (!child || child.exitCode !== null) return;
  const exit = new Promise((done) => child.once("exit", done));
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true });
  else child.kill();
  await Promise.race([exit, new Promise((done) => setTimeout(done, 5000))]);
}

async function save(content, expectedVersion) {
  return fetch(`${cmsOrigin}/api/drafts`, {
    method: "PUT", headers: { Origin: cmsOrigin, "Content-Type": "application/json" },
    body: JSON.stringify({ pageKey: "inicio", fieldKey: "hero_support", content, expectedVersion }),
  });
}

function texts(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? texts(path) : /\.(html|js|json|txt|xml|webmanifest)$/.test(entry.name) ? [readFileSync(path, "utf8")] : [];
  }).join("\n");
}

test("CMS usa D1 local y solo activa una revisión aprobada tras verificar el build", { timeout: 300000 }, async () => {
  mkdirSync(dataRoot, { recursive: true });
  const folder = mkdtempSync(join(dataRoot, "publication-test-"));
  const output = join(folder, "out");
  const repeatOutput = join(folder, "repeat");
  const legacy = join(folder, "legacy.sqlite");
  migrate(legacy);
  const old = new DatabaseSync(legacy);
  old.prepare("INSERT INTO editorial_texts (page_key, field_key, draft_content, draft_version, updated_at) VALUES (?, ?, ?, ?, ?)")
    .run("inicio", "hero_support", "Texto legado exacto", 2, "2026-11-03T00:00:00.000Z");
  old.close();

  const env = {
    ...process.env, CMS_LOCAL_ONLY: "1", CMS_LOCAL_TEST: "1", CMS_LOCAL_PORT: "3210",
    CMS_D1_PORT: "3299", CMS_D1_STATE_DIR: join(folder, "d1"), CMS_LEGACY_DB_PATH: legacy,
    XDG_CONFIG_HOME: join(folder, "xdg"), WRANGLER_SEND_METRICS: "false", CI: "1", NEXT_TELEMETRY_DISABLED: "1",
  };
  const baselineEnv = { ...env, POQATA_LOCAL_OUTPUT_DIR: relative(root, output).replaceAll("\\", "/") };
  delete baselineEnv.POQATA_PUBLIC_SNAPSHOT_PATH;
  delete baselineEnv.POQATA_PUBLIC_APPROVAL_ID;
  const baseline = cli(next, ["build"], baselineEnv);
  assert.equal(baseline.status, 0, baseline.stdout + baseline.stderr);
  const initialHtml = readFileSync(join(output, "index.html"), "utf8");
  assert.match(initialHtml, /Desarrollamos software a medida para resolver necesidades empresariales/);
  const initialHash = digest(initialHtml);

  let child;
  const contentA = "  Texto aprobado A <script>alert(1)</script>  ";
  const contentB = "Texto aprobado B, siguiente revisión.";
  const privateLater = "BORRADOR_PRIVADO_POSTERIOR";
  let evidence;
  try {
    child = await start(env);
    const imported = await (await fetch(`${cmsOrigin}/api/drafts?pageKey=inicio&fieldKey=hero_support`)).json();
    assert.equal(imported.content, "Texto legado exacto");
    assert.equal(imported.version, 2);

    const firstSave = await save(contentA, 2);
    assert.equal(firstSave.status, 200);
    assert.equal((await firstSave.json()).version, 3);
    assert.equal(digest(readFileSync(join(output, "index.html"), "utf8")), initialHash);

    await stop(child);
    child = await start(env);
    const recovered = await (await fetch(`${cmsOrigin}/api/drafts?pageKey=inicio&fieldKey=hero_support`)).json();
    assert.equal(recovered.content, contentA);
    assert.equal(recovered.version, 3);
    const preview = await fetch(`${cmsOrigin}/textos/inicio/vista-previa`);
    assert.equal(preview.status, 200);
    const previewHtml = await preview.text();
    assert.match(previewHtml, /Texto aprobado A/);
    assert.match(previewHtml, /Borrador · revisión (?:<!-- -->)*3/);
    assert.match(previewHtml, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    const unguarded = await fetch("http://127.0.0.1:3299/draft?pageKey=inicio&fieldKey=hero_support");
    assert.equal(unguarded.status, 403);

    const approveA = cli(approveScript, ["--version", "3"], env);
    assert.equal(approveA.status, 0, approveA.stdout + approveA.stderr);
    const idA = /"approvalId":\s*"([^"]+)"/.exec(approveA.stdout)?.[1];
    assert.ok(idA);
    assert.equal(digest(readFileSync(join(output, "index.html"), "utf8")), initialHash);

    const secondSave = await save(contentB, 3);
    assert.equal(secondSave.status, 200);
    assert.equal((await secondSave.json()).version, 4);
    const buildA = cli(buildScript, ["--approval", idA, "--output", relative(root, output)], env);
    assert.equal(buildA.status, 0, buildA.stdout + buildA.stderr);
    const htmlA = readFileSync(join(output, "index.html"), "utf8");
    assert.match(htmlA, /Texto aprobado A/);
    assert.match(htmlA, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(htmlA, /<script>alert\(1\)<\/script>/);
    assert.ok(!texts(output).includes(contentB));
    const evidenceA = JSON.parse(readFileSync(output + ".verification.json", "utf8"));
    assert.equal(evidenceA.status, "compilación local verificada");
    assert.deepEqual(evidenceA.routes.map((route) => route.status), [200, 200, 200, 200]);

    const approveB = cli(approveScript, ["--version", "4"], env);
    assert.equal(approveB.status, 0, approveB.stdout + approveB.stderr);
    const idB = /"approvalId":\s*"([^"]+)"/.exec(approveB.stdout)?.[1];
    assert.ok(idB);
    const oldArtifactHash = digest(htmlA);
    const failedBuild = cli(buildScript, ["--approval", idB, "--output", relative(root, output)], { ...env, POQATA_TEST_FAIL_BUILD: "1" });
    assert.notEqual(failedBuild.status, 0, "El fallo inducido debe detener el build de Next");
    assert.equal(digest(readFileSync(join(output, "index.html"), "utf8")), oldArtifactHash);

    const buildB = cli(buildScript, ["--approval", idB, "--output", relative(root, output)], env);
    assert.equal(buildB.status, 0, buildB.stdout + buildB.stderr);
    const htmlB = readFileSync(join(output, "index.html"), "utf8");
    assert.match(htmlB, /Texto aprobado B/);
    assert.ok(!htmlB.includes(contentA));
    assert.notEqual(digest(htmlB), oldArtifactHash);
    const evidenceB = JSON.parse(readFileSync(output + ".verification.json", "utf8"));
    assert.notEqual(evidenceA.contentHash, evidenceB.contentHash);

    const buildRepeat = cli(buildScript, ["--approval", idB, "--output", relative(root, repeatOutput)], env);
    assert.equal(buildRepeat.status, 0, buildRepeat.stdout + buildRepeat.stderr);
    const repeatEvidence = JSON.parse(readFileSync(repeatOutput + ".verification.json", "utf8"));
    assert.equal(repeatEvidence.contentHash, evidenceB.contentHash);
    assert.equal(repeatEvidence.artifactHash, evidenceB.artifactHash);

    const thirdSave = await save(privateLater, 4);
    assert.equal(thirdSave.status, 200);
    const stale = cli(approveScript, ["--version", "4"], env);
    assert.notEqual(stale.status, 0);
    assert.ok(!texts(output).includes(privateLater));
    evidence = {
      baseCommit: "a2fac55", backend: "D1 local de Wrangler", importedVersion: 2,
      approvedA: { approvalId: idA, contentHash: evidenceA.contentHash, artifactHash: evidenceA.artifactHash },
      approvedB: { approvalId: idB, contentHash: evidenceB.contentHash, artifactHash: evidenceB.artifactHash },
      repeatedArtifactMatches: true, failedBuildPreservedPrevious: true,
      staleRevisionRejected: true, previewRecoveredFromD1: true, workerGuarded: true,
      routes: evidenceB.routes, result: "compilación local verificada",
    };
  } finally {
    if (child) await stop(child);
  }
  const evidencePath = resolve(root, process.env.CMS_PUBLICATION_EVIDENCE_PATH || "cms/evidence/increment-03-local.json");
  const { writeFileSync } = await import("node:fs");
  writeFileSync(evidencePath, JSON.stringify(evidence, null, 2) + "\n");
});
