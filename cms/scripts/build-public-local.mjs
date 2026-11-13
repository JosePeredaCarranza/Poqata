import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, openSync, closeSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { requestLocalD1 } from "./local-d1-request.mjs";
import { startStaticServer } from "./static-server.mjs";
import { normalizeStaticExport } from "../../scripts/normalize-static-export.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const dataRoot = resolve(root, "cms/.data");
const publicationRoot = resolve(dataRoot, "publication");
const next = resolve(root, "node_modules/next/dist/bin/next");
const digest = (value) => createHash("sha256").update(value).digest("hex");

function inside(parent, target) {
  const part = relative(parent, target);
  return part !== "" && !part.startsWith("..") && !isAbsolute(part);
}

function options(args) {
  const parsed = {};
  for (let index = 0; index < args.length; index += 2) {
    if (!args[index]?.startsWith("--") || !args[index + 1]) throw new Error("Uso: npm run site:build:local -- --approval ID [--output RUTA]");
    parsed[args[index].slice(2)] = args[index + 1];
  }
  if (!/^inicio-hero_support-v[1-9]\d*-[a-f0-9]{64}$/.test(parsed.approval ?? "") ||
    Object.keys(parsed).some((key) => !["approval", "output"].includes(key))) {
    throw new Error("Identificador de aprobación o argumento no válido.");
  }
  const output = resolve(root, parsed.output ?? "out");
  if (output !== resolve(root, "out") &&
    (!inside(dataRoot, output) || output === publicationRoot || inside(publicationRoot, output))) {
    throw new Error("La salida local debe ser out/ o un directorio dentro de cms/.data.");
  }
  return { approvalId: parsed.approval, output };
}

function assertWithin(parent, target) {
  if (!inside(realpathSync(parent), realpathSync(target))) throw new Error("Ruta de compilación fuera del espacio local.");
}

function listFiles(directory, prefix = "") {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    const name = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? listFiles(path, name) : [{ path, name }];
  });
}

function manifest(directory) {
  const files = listFiles(directory).sort((a, b) => a.name.localeCompare(b.name));
  const entries = files.map(({ path, name }) => ({ path: name, size: readFileSync(path).length, sha256: digest(readFileSync(path)) }));
  return { artifactHash: digest(JSON.stringify(entries)), files: entries };
}

async function verifyHttp(directory, approvalId, contentHash) {
  const server = await startStaticServer(directory);
  try {
    const routes = [];
    for (const route of ["/", "/robots.txt", "/sitemap.xml", "/manifest.webmanifest"]) {
      const response = await fetch(server.origin + route, { signal: AbortSignal.timeout(3000) });
      if (response.status !== 200) throw new Error(`HTTP ${response.status} en ${route}`);
      const body = await response.text();
      if (route === "/" && (!body.includes(`data-editorial-revision="${approvalId}"`) ||
        !body.includes(`data-content-sha256="${contentHash}"`))) {
        throw new Error("El HTML no identifica la revisión aprobada.");
      }
      routes.push({ route, status: response.status });
    }
    return routes;
  } finally { await server.close(); }
}

let stage;
let lock;
let lockOwned = false;
try {
  const { approvalId, output } = options(process.argv.slice(2));
  mkdirSync(publicationRoot, { recursive: true });
  lock = resolve(publicationRoot, "build.lock");
  const lockHandle = openSync(lock, "wx");
  closeSync(lockHandle);
  lockOwned = true;

  const response = await requestLocalD1(`/approval?id=${encodeURIComponent(approvalId)}`);
  if (!response.ok) throw new Error(`La revisión no está aprobada en D1 local (${response.status}).`);
  const approved = await response.json();
  if (approved.approvalId !== approvalId || approved.pageKey !== "inicio" || approved.fieldKey !== "hero_support" ||
    !Number.isSafeInteger(approved.sourceVersion) || approved.sourceVersion < 1 ||
    typeof approved.content !== "string" || digest(approved.content) !== approved.contentHash) {
    throw new Error("La revisión aprobada no superó la comprobación de integridad.");
  }

  const snapshot = {
    schemaVersion: 1, pageKey: "inicio", fieldKey: "hero_support",
    sourceVersion: approved.sourceVersion, content: approved.content,
    contentHash: approved.contentHash, approvalId,
  };
  const snapshotText = JSON.stringify(snapshot) + "\n";
  const snapshots = resolve(publicationRoot, "snapshots");
  mkdirSync(snapshots, { recursive: true });
  const snapshotPath = resolve(snapshots, approvalId + ".json");
  if (existsSync(snapshotPath)) {
    if (readFileSync(snapshotPath, "utf8") !== snapshotText) throw new Error("Un snapshot anterior difiere de la revisión aprobada.");
  } else writeFileSync(snapshotPath, snapshotText, { flag: "wx" });

  stage = mkdtempSync(resolve(publicationRoot, "stage-"));
  assertWithin(publicationRoot, stage);
  const buildEnv = {
    ...process.env,
    POQATA_PUBLIC_SNAPSHOT_PATH: snapshotPath,
    POQATA_PUBLIC_APPROVAL_ID: approvalId,
    POQATA_LOCAL_OUTPUT_DIR: relative(root, stage).replaceAll("\\", "/"),
    NEXT_TELEMETRY_DISABLED: "1",
  };
  if (process.env.CMS_LOCAL_TEST === "1" && process.env.POQATA_TEST_FAIL_BUILD === "1") {
    const invalid = resolve(publicationRoot, "invalid-snapshot-test.json");
    writeFileSync(invalid, "{}\n");
    buildEnv.POQATA_PUBLIC_SNAPSHOT_PATH = invalid;
  }
  const build = spawnSync(process.execPath, [next, "build"], {
    cwd: root, env: buildEnv, encoding: "utf8", timeout: 120000, windowsHide: true,
  });
  if (build.status !== 0) throw new Error("Falló Next.js; la compilación anterior permanece activa.\n" + build.stdout + build.stderr);
  normalizeStaticExport(stage);

  const pocMarker = resolve(stage, "__poc-version.json");
  if (existsSync(pocMarker)) unlinkSync(pocMarker);
  const html = readFileSync(resolve(stage, "index.html"), "utf8");
  if (!html.includes(`data-editorial-revision="${approvalId}"`) || !html.includes(`data-content-sha256="${approved.contentHash}"`)) {
    throw new Error("El HTML generado no contiene la revisión aprobada.");
  }
  const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
  if (!html.includes(escapeHtml(approved.content))) throw new Error("El HTML no contiene el texto público aprobado.");
  const forbidden = ["CMS_LOCAL_DB_PATH", "CMS_D1_URL", "editorial_approvals", "x-poqata-local-cms", "127.0.0.1:3199"];
  for (const { path, name } of listFiles(stage)) {
    if (!/\.(html|js|json|txt|xml|webmanifest)$/.test(name)) continue;
    const content = readFileSync(path, "utf8");
    if (forbidden.some((item) => content.includes(item))) throw new Error(`Dato administrativo en el artefacto: ${name}`);
  }
  const routes = await verifyHttp(stage, approvalId, approved.contentHash);
  const artifacts = manifest(stage);

  mkdirSync(dirname(output), { recursive: true });
  if (output !== resolve(root, "out")) {
    const resolvedParent = realpathSync(dirname(output));
    if (!inside(realpathSync(dataRoot), resolvedParent)) throw new Error("Salida fuera de cms/.data.");
  }
  if (existsSync(output)) assertWithin(output === resolve(root, "out") ? root : dataRoot, output);
  const backups = resolve(publicationRoot, "previous");
  mkdirSync(backups, { recursive: true });
  const backup = resolve(backups, `${Date.now()}-${basename(output)}`);
  let movedOld = false;
  try {
    if (existsSync(output)) { renameSync(output, backup); movedOld = true; }
    renameSync(stage, output);
    stage = undefined;
  } catch (error) {
    if (movedOld && !existsSync(output)) renameSync(backup, output);
    throw error;
  }

  const evidence = {
    status: "compilación local verificada", approvalId,
    sourceVersion: approved.sourceVersion, contentHash: approved.contentHash,
    artifactHash: artifacts.artifactHash, artifactCount: artifacts.files.length,
    routes, output: relative(root, output).replaceAll("\\", "/"),
    previousArtifact: movedOld ? relative(root, backup).replaceAll("\\", "/") : null,
    buildExitCode: build.status,
  };
  const evidencePath = output === resolve(root, "out")
    ? resolve(publicationRoot, "active.json") : output + ".verification.json";
  writeFileSync(evidencePath, JSON.stringify(evidence, null, 2) + "\n");
  console.log(JSON.stringify(evidence, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  if (stage && existsSync(stage)) {
    try { assertWithin(publicationRoot, stage); rmSync(stage, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); }
    catch (error) { console.error("No se pudo limpiar la compilación temporal:", error); process.exitCode = 1; }
  }
  const invalid = resolve(publicationRoot, "invalid-snapshot-test.json");
  if (process.env.CMS_LOCAL_TEST === "1" && existsSync(invalid)) unlinkSync(invalid);
  if (lockOwned && lock && existsSync(lock)) unlinkSync(lock);
}
