import { spawn, spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { recoverLocalUsers } from "./recover-local-users.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
const state =
  process.env.POQATA_PAYLOAD_STATE_DIR || resolve(root, ".data/cloudflare");
await recoverLocalUsers(state);
const child = spawn(
  process.execPath,
  [
    resolve(root, "node_modules/wrangler/bin/wrangler.js"),
    "dev",
    "--local",
    "--ip",
    "127.0.0.1",
    "--port",
    "3201",
    "--persist-to",
    state,
  ],
  {
    cwd: root,
    env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
    stdio: "inherit",
    windowsHide: true,
  },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    if (child.pid && child.exitCode === null) {
      if (process.platform === "win32")
        spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
          windowsHide: true,
        });
      else child.kill();
    }
  });
child.on("exit", (code) => {
  process.exitCode = code || 0;
});
