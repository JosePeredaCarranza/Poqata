import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
process.loadEnvFile(resolve(root, ".dev.vars"));
const build = spawnSync(
  process.execPath,
  [resolve(root, "node_modules/next/dist/bin/next"), "build", "--webpack"],
  {
    cwd: root,
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      WRANGLER_SEND_METRICS: "false",
    },
    stdio: "inherit",
    windowsHide: true,
  },
);
if (build.error) console.error(build.error);
if (build.status === 0) await import("./sanitize-traces.mjs");
process.exitCode = build.status || (build.error ? 1 : 0);
