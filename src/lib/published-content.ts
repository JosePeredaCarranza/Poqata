import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import destinations from "../../content/editorial-destinations.json";
import type { Project, TechnicalArticle } from "./publications";

type Page = {
  key: string;
  fieldKey: string;
  content: string;
  sourceId: number;
  updatedAt: string;
};
export type PublishedContent = {
  schemaVersion: 2;
  source: "payload";
  revisionId: string;
  contentHash: string;
  pages: Page[];
  projects: Project[];
  articles: TechnicalArticle[];
  legal?: LegalInfo;
  media: {
    filename: string;
    sha256: string;
    src: string;
    alt: string;
    width: number;
    height: number;
  }[];
};
// Datos del titular (global legalInfo de Payload). Campos vacíos = pendientes.
export type LegalInfo = {
  businessName?: string;
  ruc?: string;
  fiscalAddress?: string;
  privacyEmail?: string;
  dataBankRegistration?: string;
};

export function legalInfo(): LegalInfo {
  return publishedContent()?.legal ?? {};
}

export function publishedContent(): PublishedContent | null {
  const path = process.env.POQATA_PUBLIC_SNAPSHOT_PATH;
  if (!path) return null;
  const snapshot = JSON.parse(readFileSync(path, "utf8"));
  const { revisionId, contentHash, ...content } = snapshot;
  const hash = createHash("sha256")
    .update(JSON.stringify(content))
    .digest("hex");
  if (
    content.schemaVersion !== 2 ||
    content.source !== "payload" ||
    hash !== contentHash ||
    revisionId !== `payload-${hash}` ||
    !Array.isArray(content.pages) ||
    content.pages.length !== 7 ||
    !Array.isArray(content.articles) ||
    !Array.isArray(content.projects)
  )
    throw new Error("Snapshot público de Payload no válido.");
  for (const destination of destinations) {
    const page = content.pages.find(
      (item: Page) => item.key === destination.key,
    );
    if (
      !page ||
      page.fieldKey !== destination.fieldKey ||
      typeof page.content !== "string" ||
      !page.content.trim() ||
      page.content.length > 280
    )
      throw new Error("Falta un destino editorial aprobado.");
  }
  return snapshot as PublishedContent;
}
export function publishedPage(key: string, fallback: string) {
  return (
    publishedContent()?.pages.find((page) => page.key === key)?.content ??
    fallback
  );
}
