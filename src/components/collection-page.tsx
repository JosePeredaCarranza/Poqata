import Link from "next/link";
import { collections } from "@/lib/commercial-content";
import { PageHero } from "./page-hero";
import { TextLink } from "./text-link";
import { ContactBand } from "./contact-band";
import { Arrow } from "./arrow";
import "./collection-note.css";
import "./collection-page.css";

export function CollectionPage({
  kind,
  entries = [],
}: {
  kind: keyof typeof collections;
  entries?: { slug: string; title: string; summary: string }[];
}) {
  const content = collections[kind];
  return (
    <main id="contenido" className={`container collection collection--${kind}`}>
      <PageHero
        label={content.label}
        name={content.name}
        title={content.title}
        intro={content.intro}
      />
      {entries.length ? (
        <section className="publication-index" aria-label={content.name}>
          {entries.map((entry) => (
            <article key={entry.slug}>
              <h2>
                <Link href={`/${kind}/${entry.slug}/`}>
                  {entry.title}
                  <Arrow />
                </Link>
              </h2>
              <p>{entry.summary}</p>
            </article>
          ))}
        </section>
      ) : (
        <section className="panel empty-state">
          <p className="label">{content.name.toUpperCase()}</p>
          <h2>{content.empty}</h2>
          <p>{content.detail}</p>
          <div className="empty-actions">
            <TextLink href="/servicios/">
              {kind === "proyectos"
                ? "Explorar nuestros servicios"
                : "Ver servicios"}
            </TextLink>
            {kind === "proyectos" && (
              <TextLink href="/contacto/">Hablar con Poqata</TextLink>
            )}
          </div>
        </section>
      )}
      <section className="collection-note">
        <p className="label">{content.noteLabel}</p>
        <p>{content.note}</p>
      </section>
      <ContactBand
        title="Conversemos sobre lo que necesitas."
        text="El alcance y presupuesto se determinan para cada caso."
      />
    </main>
  );
}
