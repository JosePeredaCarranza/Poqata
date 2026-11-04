import { spawnSync } from "node:child_process";
import { readdirSync, realpathSync, rmSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const stateRoot = resolve(root, "cms/.data");
const testFile = resolve(root, "cms/tests/local-publication.test.mjs");
const result = spawnSync(process.execPath, ["--test", testFile], { cwd: root, stdio: "inherit", windowsHide: true });

try {
  const resolvedRoot = realpathSync(stateRoot);
  for (const entry of readdirSync(resolvedRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^publication-test-[A-Za-z0-9]+$/.test(entry.name)) continue;
    const target = realpathSync(join(resolvedRoot, entry.name));
    if (!target.startsWith(resolvedRoot + sep)) throw new Error("El estado temporal salió de cms/.data.");
    rmSync(target, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
  }
} catch (error) {
  console.error("No se pudo limpiar el estado temporal:", error);
  process.exitCode = 1;
}
if (result.error) { console.error(result.error); process.exitCode = 1; }
else if (result.status !== 0) process.exitCode = result.status ?? 1;
