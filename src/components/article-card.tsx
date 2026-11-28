import Link from "next/link";
import { Arrow } from "./arrow";
import { TagList } from "./tag";
import "./article-card.css";

// R / Tarjeta artículo · Figma 2139:1118 (tema, título, resumen, autoría).
export function ArticleCard({
  href,
  topic,
  title,
  summary,
  author,
  headingLevel = "h3",
}: {
  href: string;
  topic: string;
  title: string;
  summary: string;
  author: string;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <article className="article-card">
      <TagList items={[topic]} />
      <Heading className="article-card-title">
        <Link href={href}>{title}</Link>
      </Heading>
      <p className="article-card-summary">{summary}</p>
      <div className="article-card-meta">
        <span>{author}</span>
        <Arrow size={20} />
      </div>
    </article>
  );
}
