import type { MediaSource } from "@/components/media";
import manifest from "./image-manifest.json";
import { basePath } from "./site";

export type ImageName = keyof typeof manifest;

// Fuente responsive (AVIF + WebP) para un recurso exportado por
// scripts/optimize-images.mjs. `sizes` describe el ancho que ocupa en pantalla.
export function siteImage(
  name: ImageName,
  alt: string,
  sizes = "100vw",
): MediaSource {
  const item = manifest[name];
  const url = (w: number, ext: string) =>
    `${basePath}/${item.path}/${name}-${w}.${ext}`;
  const set = (ext: string) =>
    item.widths.map((w) => `${url(w, ext)} ${w}w`).join(", ");
  const fallback = item.widths[Math.min(1, item.widths.length - 1)];
  return {
    src: url(fallback, "webp"),
    srcSet: set("webp"),
    avifSrcSet: set("avif"),
    sizes,
    alt,
    width: item.width,
    height: item.height,
  };
}
