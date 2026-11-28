import Link from "next/link";
import { Arrow } from "./arrow";
import { Media, type MediaSource } from "./media";
import { TagList } from "./tag";
import "./project-card.css";

// R / Tarjeta proyecto · Figma 2126:1065 (Escritorio y Móvil por ancho).
// El título es el enlace y se extiende sobre toda la tarjeta.
export function ProjectCard({
  href,
  title,
  summary,
  image,
  tags,
  headingLevel = "h3",
}: {
  href: string;
  title: string;
  summary: string;
  image: MediaSource;
  tags: (string | undefined)[];
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <article className="project-card">
      <div className="project-card-view">
        <div className="project-card-screen">
          <span className="project-card-bar" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <Media image={image} className="project-card-shot" />
        </div>
      </div>
      <TagList items={tags} />
      <Heading className="project-card-title">
        <Link href={href}>{title}</Link>
      </Heading>
      <p className="project-card-summary">{summary}</p>
      <span className="project-card-link" aria-hidden="true">
        Ver caso
        <Arrow />
      </span>
    </article>
  );
}
