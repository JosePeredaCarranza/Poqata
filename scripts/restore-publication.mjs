// Restaura content/publication/ (versionado) en editorial/.data/publication/
// para que site:build:local compile la publicación aprobada en CI.
// Imprime el revisionId para usarlo con --snapshot.
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const source = join(root, "content/publication");
const target = join(root, "editorial/.data/publication");
const text = readFileSync(join(source, "snapshot.json"), "utf8");
const snapshot = JSON.parse(text);
mkdirSync(join(target, "snapshots"), { recursive: true });
mkdirSync(join(target, "assets"), { recursive: true });
copyFileSync(
  join(source, "snapshot.json"),
  join(target, "snapshots", `${snapshot.revisionId}.json`),
);
for (const asset of snapshot.media) {
  const bytes = readFileSync(join(source, "assets", asset.filename));
  if (createHash("sha256").update(bytes).digest("hex") !== asset.sha256)
    throw new Error(`Imagen alterada: ${asset.filename}`);
  copyFileSync(
    join(source, "assets", asset.filename),
    join(target, "assets", asset.filename),
  );
}
process.stdout.write(snapshot.revisionId);
