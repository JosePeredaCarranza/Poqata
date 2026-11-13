import {
  existsSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const privatePath = (path) =>
  /^(\.data\/|\.wrangler\/|\.dev\.vars(?:\.|$))/.test(
    relative(root, path).replaceAll("\\", "/"),
  );
// Next 16's trace exclude matcher does not normalize Windows path separators.
// Apply the same exclusions to generated traces before OpenNext reads them.
function sanitize(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const file = join(folder, entry.name);
    if (entry.isDirectory()) sanitize(file);
    else if (entry.name.endsWith(".nft.json")) {
      const trace = JSON.parse(readFileSync(file, "utf8"));
      trace.files = trace.files.filter(
        (item) => !privatePath(resolve(dirname(file), item)),
      );
      writeFileSync(file, JSON.stringify(trace));
    }
  }
}
sanitize(join(root, ".next/server"));
const standalone = join(root, ".next/standalone");
if (existsSync(standalone)) {
  const parent = realpathSync(standalone);
  for (const entry of readdirSync(parent)) {
    if (
      ![".data", ".wrangler"].includes(entry) &&
      !/^\.dev\.vars(?:\.|$)/.test(entry)
    )
      continue;
    const target = realpathSync(join(parent, entry));
    if (!target.startsWith(parent + sep))
      throw new Error("La copia de compilación apunta fuera de standalone.");
    rmSync(target, {
      recursive: true,
      force: true,
      maxRetries: 10,
      retryDelay: 200,
    });
  }
}
