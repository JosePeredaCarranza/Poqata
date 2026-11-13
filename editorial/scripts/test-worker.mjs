import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
const cwd = fileURLToPath(new URL("../", import.meta.url));
const npm = process.env.npm_execpath;
if (!npm) throw new Error("Ejecuta npm run cms:test:worker desde la raíz.");
const build = spawnSync(process.execPath, [npm, "run", "worker:build"], {
  cwd,
  env: process.env,
  stdio: "inherit",
  windowsHide: true,
});
if (build.status !== 0) process.exit(build.status || 1);
function files(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(folder, entry.name))
      : [join(folder, entry.name)],
  );
}
const secret = readFileSync(join(cwd, ".dev.vars"), "utf8")
  .match(/^PAYLOAD_SECRET=(.+)$/m)?.[1]
  ?.trim();
for (const file of files(join(cwd, ".open-next"))) {
  const path = relative(cwd, file).replaceAll("\\", "/");
  if (/(^|\/)\.data\/|(^|\/)\.dev\.vars|\.sqlite(?:-shm|-wal)?$/.test(path))
    throw new Error("El bundle incluye estado local privado: " + path);
  if (secret && readFileSync(file).includes(Buffer.from(secret)))
    throw new Error("El bundle contiene un secreto local.");
}
const test = spawnSync(process.execPath, ["tests/editorial.test.mjs"], {
  cwd,
  env: { ...process.env, POQATA_TEST_WORKER: "1" },
  stdio: "inherit",
  windowsHide: true,
});
process.exitCode = test.status ?? 1;
