// Isolated static activation, retained from increment 03 and verified with Payload snapshots.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  closeSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeStaticExport } from "./normalize-static-export.mjs";
import { startStaticServer } from "./static-server.mjs";
import { preparePublicRoutes } from "./prepare-public-routes.mjs";

const root = fileURLToPath(new URL("../", import.meta.url)),
  publication = join(root, "editorial/.data/publication");
const digest = (value) => createHash("sha256").update(value).digest("hex");
const within = (parent, target) => {
  const part = relative(parent, target);
  return !!part && !part.startsWith("..") && !isAbsolute(part);
};
const files = (folder) =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(folder, entry.name))
      : [join(folder, entry.name)],
  );
let stage,
  locked = false;
const lock = join(publication, "build.lock");
try {
  const args = process.argv.slice(2),
    options = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!["--snapshot", "--output"].includes(args[i]) || !args[i + 1])
      throw new Error(
        "Uso: npm run site:build:local -- --snapshot payload-HASH [--output editorial/.data/mi-salida]",
      );
    options[args[i]] = args[i + 1];
  }
  const id = options["--snapshot"];
  if (!/^payload-[a-f0-9]{64}$/.test(id || ""))
    throw new Error(
      "Selecciona un snapshot aprobado de Payload con --snapshot.",
    );
  const output = resolve(root, options["--output"] || "out"),
    data = join(root, "editorial/.data");
  if (
    output !== resolve(root, "out") &&
    (!within(data, output) ||
      output === publication ||
      within(publication, output))
  )
    throw new Error("Salida fuera de las rutas locales permitidas.");
  mkdirSync(publication, { recursive: true });
  closeSync(openSync(lock, "wx"));
  locked = true;
  const snapshotPath = join(publication, "snapshots", `${id}.json`),
    snapshot = JSON.parse(readFileSync(snapshotPath, "utf8"));
  const { revisionId, contentHash, ...content } = snapshot;
  if (
    revisionId !== id ||
    content.schemaVersion !== 2 ||
    content.source !== "payload" ||
    digest(JSON.stringify(content)) !== contentHash ||
    id !== `payload-${contentHash}`
  )
    throw new Error("Integridad del snapshot no válida.");
  preparePublicRoutes(snapshot, true);
  stage = mkdtempSync(join(publication, "stage-"));
  if (!within(realpathSync(publication), realpathSync(stage)))
    throw new Error("Directorio temporal no válido.");
  const env = {
    ...process.env,
    POQATA_PUBLIC_SNAPSHOT_PATH: snapshotPath,
    POQATA_PUBLIC_APPROVAL_ID: id,
    POQATA_LOCAL_OUTPUT_DIR: relative(root, stage).replaceAll("\\", "/"),
    NEXT_TELEMETRY_DISABLED: "1",
  };
  if (
    process.env.POQATA_PUBLICATION_TEST === "1" &&
    process.env.POQATA_FAIL_BUILD === "1"
  )
    env.POQATA_PUBLIC_SNAPSHOT_PATH = join(
      publication,
      "missing-test-snapshot.json",
    );
  const build = spawnSync(
    process.execPath,
    [join(root, "node_modules/next/dist/bin/next"), "build"],
    { cwd: root, env, encoding: "utf8", windowsHide: true, timeout: 180000 },
  );
  if (build.status !== 0)
    throw new Error(
      "Falló Next. La salida anterior permanece intacta.\n" +
        build.stdout +
        build.stderr,
    );
  normalizeStaticExport(stage);
  for (const asset of snapshot.media) {
    if (!/^[a-f0-9]{64}\.(png|jpg|webp)$/.test(asset.filename))
      throw new Error("Nombre de medio no válido.");
    const source = join(publication, "assets", asset.filename),
      bytes = readFileSync(source);
    if (digest(bytes) !== asset.sha256)
      throw new Error("El medio no coincide con su hash.");
    mkdirSync(join(stage, "media"), { recursive: true });
    copyFileSync(source, join(stage, "media", asset.filename));
  }
  const html = readFileSync(join(stage, "index.html"), "utf8");
  if (!html.includes(`data-editorial-revision="${id}"`))
    throw new Error("La página no identifica el snapshot seleccionado.");
  const forbidden = [
    "PAYLOAD_SECRET",
    "CMS_D1_URL",
    "editorial_approvals",
    "payload-token",
    "127.0.0.1:3200/api",
    "BORRADOR_PRIVADO_PAYLOAD",
  ];
  for (const file of files(stage).filter((file) =>
    /\.(html|js|json|txt|xml)$/.test(file),
  ))
    if (forbidden.some((text) => readFileSync(file, "utf8").includes(text)))
      throw new Error("Contenido administrativo o privado en el artefacto.");
  const manifest = files(stage)
    .map((file) => ({
      path: relative(stage, file).replaceAll("\\", "/"),
      sha256: digest(readFileSync(file)),
    }))
    .sort((a, b) => a.path.localeCompare(b.path));
  const artifactHash = digest(JSON.stringify(manifest)),
    server = await startStaticServer(stage),
    routes = [];
  try {
    const paths = [
      "/",
      "/servicios/",
      "/servicios/desarrollo-web/",
      "/servicios/sistemas-empresariales-personalizados/",
      "/servicios/aplicaciones-moviles/",
      "/nosotros/",
      "/contacto/",
      "/proyectos/",
      "/articulos/",
      "/privacidad/",
      "/cookies/",
      "/libro-de-reclamaciones/",
      ...snapshot.projects.map((doc) => `/proyectos/${doc.slug}/`),
      ...snapshot.articles.map((doc) => `/articulos/${doc.slug}/`),
      ...snapshot.media.map((asset) => asset.src),
    ];
    for (const path of paths) {
      const response = await fetch(server.origin + path);
      if (response.status !== 200)
        throw new Error(`HTTP ${response.status} en ${path}`);
      routes.push({ path, status: 200 });
    }
  } finally {
    await server.close();
  }
  mkdirSync(dirname(output), { recursive: true });
  const parent = realpathSync(dirname(output));
  if (parent !== realpathSync(root) && !within(realpathSync(root), parent))
    throw new Error("La salida no pertenece al repositorio.");
  if (output !== join(root, "out") && !within(realpathSync(data), parent))
    throw new Error("La salida resuelta no pertenece a editorial/.data.");
  if (existsSync(output) && !within(realpathSync(root), realpathSync(output)))
    throw new Error("La salida resuelta no pertenece al repositorio.");
  const previous = join(publication, "previous");
  mkdirSync(previous, { recursive: true });
  const backup = join(previous, `${Date.now()}-out`);
  let moved = false;
  try {
    if (existsSync(output)) {
      renameSync(output, backup);
      moved = true;
    }
    renameSync(stage, output);
    stage = undefined;
  } catch (error) {
    if (moved && !existsSync(output)) renameSync(backup, output);
    throw error;
  }
  const evidence = {
    result: "compilación local verificada",
    revisionId: id,
    contentHash,
    artifactHash,
    buildExitCode: 0,
    routes,
    output: relative(root, output),
    previousArtifact: moved ? relative(root, backup) : null,
  };
  writeFileSync(
    output === join(root, "out")
      ? join(publication, "active.json")
      : output + ".verification.json",
    JSON.stringify(evidence, null, 2) + "\n",
  );
  console.log(JSON.stringify(evidence, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (
    stage &&
    existsSync(stage) &&
    within(realpathSync(publication), realpathSync(stage))
  )
    rmSync(stage, {
      recursive: true,
      force: true,
      maxRetries: 10,
      retryDelay: 200,
    });
  if (locked) unlinkSync(lock);
}
