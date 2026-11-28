// Exporta los originales del rediseño (design/rediseno-2026/recursos) a
// public/images en AVIF y WebP con varios anchos, y escribe el manifiesto que
// usa la web (src/lib/image-manifest.json). Uso: npm run images:build
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const source = join(root, "design/rediseno-2026/recursos");
const groups = [
  { dir: "ilustraciones", out: "images/rediseno", widths: [480, 800, 1200] },
  { dir: "legal", out: "images/legal", widths: [206, 412] },
];

const manifest = {};
for (const group of groups) {
  const outDir = join(root, "public", group.out);
  mkdirSync(outDir, { recursive: true });
  for (const file of readdirSync(join(source, group.dir))) {
    if (!/\.(png|jpe?g)$/i.test(file)) continue;
    const name = basename(file, extname(file));
    const input = sharp(join(source, group.dir, file));
    const { width, height } = await input.metadata();
    const widths = group.widths.filter((w) => w < width).concat(
      group.widths.some((w) => w >= width) ? [width] : [],
    );
    for (const w of widths) {
      const resized = input.clone().resize({ width: w });
      await resized.clone().avif({ quality: 55, effort: 6 }).toFile(join(outDir, `${name}-${w}.avif`));
      await resized.clone().webp({ quality: 78, effort: 6 }).toFile(join(outDir, `${name}-${w}.webp`));
    }
    manifest[name] = { path: group.out, width, height, widths };
    console.log(`${group.dir}/${file} → ${widths.join(", ")}`);
  }
}
writeFileSync(
  join(root, "src/lib/image-manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
);
