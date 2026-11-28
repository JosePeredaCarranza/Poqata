// Deliberately no fixtures in the production catalog. These models and templates
// are ready for approved content; no detail route is emitted without real records.
export type Project = {
  slug: string;
  title: string;
  summary: string;
  nature: "Cliente" | "Propio" | "Demostración";
  relatedServiceSlug?: string;
  industry?: string;
  siteUrl?: string;
  facts?: { label: string; value: string }[];
  mobileImage?: { src: string; alt: string; width: number; height: number };
  developedTitle?: string;
  features?: string[];
  image: { src: string; alt: string; width: number; height: number };
  context: string;
  developed: string;
  evidence: string;
  developedBody?: PublicRichText[];
};
export type TechnicalArticle = {
  slug: string;
  title: string;
  topic: string;
  author: string;
  publishedAt: string;
  question: string;
  sections: { title: string; text: string }[];
  sources: { title: string; url: string }[];
  relatedServiceSlug: string;
  summary?: string;
  body?: PublicRichText[];
};
export type PublicRichText = {
  type:
    | "paragraph"
    | "heading"
    | "text"
    | "link"
    | "list"
    | "listitem"
    | "quote"
    | "linebreak"
    | "rule";
  text?: string;
  format?: number;
  tag?: "h2" | "h3" | "ul" | "ol";
  url?: string;
  children?: PublicRichText[];
};
export const publishedProjects: readonly Project[] = [];
export const publishedArticles: readonly TechnicalArticle[] = [];
// Static hosting uses the 404 document for removed and unknown URLs. A future
// server can distinguish 410 responses without exposing removed records here.
export const removedContentPolicy = "404" as const;
