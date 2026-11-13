import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
const state = resolve(
  process.env.POQATA_PAYLOAD_STATE_DIR || ".data/cloudflare",
);
const part = relative(resolve(".data"), state);
if (!part || part.startsWith("..") || isAbsolute(part))
  throw new Error(
    "Las migraciones solo admiten estado local dentro de editorial/.data.",
  );
if (!existsSync(".dev.vars"))
  writeFileSync(
    ".dev.vars",
    `PAYLOAD_SECRET=${randomBytes(48).toString("hex")}\n`,
    { flag: "wx" },
  );
process.loadEnvFile(".dev.vars");
mkdirSync(state, { recursive: true });
const result = spawnSync(
  process.execPath,
  [resolve("node_modules/payload/bin.js"), "migrate"],
  {
    cwd: root,
    env: {
      ...process.env,
      POQATA_PAYLOAD_STATE_DIR: state,
      WRANGLER_SEND_METRICS: "false",
    },
    stdio: "inherit",
    windowsHide: true,
    timeout: 120000,
  },
);
process.exitCode = result.status ?? 1;
