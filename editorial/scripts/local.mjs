import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { recoverLocalUsers } from "./recover-local-users.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 24 || (major === 24 && minor < 22))
  throw new Error(
    "Usa npm run cms:dev; el paquete incluye Node 24.22.1 local.",
  );
const data = resolve(root, ".data");
mkdirSync(data, { recursive: true });
const state = resolve(
  process.env.POQATA_PAYLOAD_STATE_DIR || resolve(data, "cloudflare"),
);
const part = relative(data, state);
if (!part || part.startsWith("..") || isAbsolute(part))
  throw new Error("El estado debe permanecer dentro de editorial/.data.");
mkdirSync(state, { recursive: true });
const vars = resolve(root, ".dev.vars");
if (!existsSync(vars))
  writeFileSync(vars, `PAYLOAD_SECRET=${randomBytes(48).toString("hex")}\n`, {
    flag: "wx",
  });
process.loadEnvFile(vars);
await recoverLocalUsers(state);
console.log(`Estado editorial local: ${resolve(state, "v3")}`);
const port = process.env.PAYLOAD_PORT || "3200";
if (!["3200", "3220"].includes(port))
  throw new Error("Puerto editorial local no permitido.");
const env = {
  ...process.env,
  POQATA_PAYLOAD_STATE_DIR: state,
  PAYLOAD_SERVER_URL: `http://127.0.0.1:${port}`,
  WRANGLER_SEND_METRICS: "false",
  NEXT_TELEMETRY_DISABLED: "1",
};
const child = spawn(
  process.execPath,
  [
    resolve(root, "node_modules/next/dist/bin/next"),
    "dev",
    "--webpack",
    "-H",
    "127.0.0.1",
    "-p",
    port,
  ],
  { cwd: root, env, stdio: "inherit", windowsHide: true },
);
function stop() {
  if (child.exitCode === null && child.pid) {
    if (process.platform === "win32")
      spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
        windowsHide: true,
      });
    else child.kill();
  }
}
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, stop);
child.on("exit", (code) => {
  process.exitCode = code || 0;
});
