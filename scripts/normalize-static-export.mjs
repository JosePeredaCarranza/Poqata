import { copyFileSync, existsSync, readdirSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Next 16.4 export/index.js collects segment paths with the platform separator,
// but convertSegmentPathToStaticExportFilename replaces only '/'. On Windows
// this emits nested __next.* directories instead of the client's dot filenames.
// Add the expected files to the artifact; never patch Next or the source tree.
export function normalizeStaticExport(directory) {
  let count = 0;
  function flatten(source, targetDirectory, parts) {
    for (const entry of readdirSync(source, { withFileTypes: true })) {
      const path = join(source, entry.name);
      const names = [...parts, entry.name];
      if (entry.isDirectory()) flatten(path, targetDirectory, names);
      else if (entry.name.endsWith(".txt")) {
        copyFileSync(path, join(targetDirectory, names.join(".")));
        count++;
      }
    }
  }
  function visit(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === "_next") continue;
      const path = join(folder, entry.name);
      if (entry.name.startsWith("__next.")) flatten(path, folder, [entry.name]);
      else visit(path);
    }
  }
  visit(resolve(directory));
  const historicalMarker = resolve(directory, "__poc-version.json");
  if (existsSync(historicalMarker)) unlinkSync(historicalMarker);
  return count;
}
if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  const count = normalizeStaticExport(
    process.env.POQATA_LOCAL_OUTPUT_DIR || process.argv[2] || "out",
  );
  console.log(
    `Export estático: ${count} archivos de navegación normalizados para Windows.`,
  );
}
