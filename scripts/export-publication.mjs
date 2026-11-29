// Copia la publicación aprobada (snapshot inmutable + imágenes) a
// content/publication/ para versionarla y que GitHub Actions compile el sitio
// sin acceso a Payload. Solo contiene contenido público aprobado.
// Uso: npm run publication:export [-- payload-HASH]  (por defecto, la activa)
import { createHash } from "node:crypto";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const source = join(root, "editorial/.data/publication");
const target = join(root, "content/publication");
const id =
  process.argv[2] ||
  JSON.parse(readFileSync(join(source, "active.json"), "utf8")).revisionId;
if (!/^payload-[a-f0-9]{64}$/.test(id ?? ""))
  throw new Error("Indica un snapshot payload-HASH válido.");
const snapshotPath = join(source, "snapshots", `${id}.json`);
const text = readFileSync(snapshotPath, "utf8");
const snapshot = JSON.parse(text);
const { revisionId, contentHash, ...content } = snapshot;
const hash = createHash("sha256").update(JSON.stringify(content)).digest("hex");
if (revisionId !== id || contentHash !== hash || id !== `payload-${hash}`)
  throw new Error("Integridad del snapshot no válida.");

rmSync(target, { recursive: true, force: true });
mkdirSync(join(target, "assets"), { recursive: true });
writeFileSync(join(target, "snapshot.json"), text);
for (const asset of snapshot.media) {
  const from = join(source, "assets", asset.filename);
  const bytes = readFileSync(from);
  if (createHash("sha256").update(bytes).digest("hex") !== asset.sha256)
    throw new Error(`Imagen alterada: ${asset.filename}`);
  copyFileSync(from, join(target, "assets", asset.filename));
}
console.log(
  JSON.stringify(
    { revisionId: id, media: snapshot.media.length, target: "content/publication" },
    null,
    2,
  ),
);
