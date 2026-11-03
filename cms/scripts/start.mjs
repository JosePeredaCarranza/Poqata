import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { migrate, dbPath } from "./migrate.mjs";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
migrate();

const nextBin = resolve(projectRoot, "node_modules/next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, "dev", "cms", "-H", "127.0.0.1", "-p", "3100"], {
  cwd: projectRoot,
  stdio: "inherit",
  env: {
    ...process.env,
    CMS_LOCAL_ONLY: "1",
    CMS_LOCAL_DB_PATH: dbPath,
    NEXT_TELEMETRY_DISABLED: "1",
  },
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}
child.on("exit", (code) => { process.exitCode = code ?? 1; });
