import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { isAbsolute } from "node:path";
import { publishedContent } from "./published-content";

type PublicHome = { content: string; approvalId: string; contentHash: string };
const initialContent =
  "Desarrollamos software a medida para resolver necesidades empresariales.";
const hash = (content: string) =>
  createHash("sha256").update(content, "utf8").digest("hex");

export function publicHome(): PublicHome {
  const payload = publishedContent();
  if (payload) {
    const content = payload.pages.find(
      (page) => page.key === "inicio",
    )!.content;
    return {
      content,
      approvalId: payload.revisionId,
      contentHash: hash(content),
    };
  }
  const snapshotPath = process.env.POQATA_PUBLIC_SNAPSHOT_PATH;
  if (!snapshotPath)
    return {
      content: initialContent,
      approvalId: "initial",
      contentHash: hash(initialContent),
    };
  if (!isAbsolute(snapshotPath))
    throw new Error("La revisión pública debe ser un snapshot absoluto.");
  const value: unknown = JSON.parse(readFileSync(snapshotPath, "utf8"));
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new Error("Snapshot público inválido.");
  const row = value as Record<string, unknown>;
  if (
    row.schemaVersion !== 1 ||
    row.pageKey !== "inicio" ||
    row.fieldKey !== "hero_support" ||
    !Number.isSafeInteger(row.sourceVersion) ||
    (row.sourceVersion as number) < 1 ||
    typeof row.content !== "string" ||
    !row.content.trim() ||
    row.content.length > 280 ||
    typeof row.contentHash !== "string" ||
    row.contentHash !== hash(row.content) ||
    row.approvalId !==
      `inicio-hero_support-v${row.sourceVersion}-${row.contentHash}`
  ) {
    throw new Error(
      "El snapshot público no coincide con la revisión aprobada.",
    );
  }
  return {
    content: row.content,
    approvalId: row.approvalId as string,
    contentHash: row.contentHash,
  };
}
