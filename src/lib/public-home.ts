import { createHash } from "node:crypto";
import { publishedContent } from "./published-content";

type PublicHome = { content: string; approvalId: string; contentHash: string };
const initialContent = "Tus procesos automatizados con software";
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
  return {
    content: initialContent,
    approvalId: "initial",
    contentHash: hash(initialContent),
  };
}
