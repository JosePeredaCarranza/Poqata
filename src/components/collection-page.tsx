import type { ReactNode } from "react";
import { collections, serviceShortNames } from "@/lib/commercial-content";
import { CollectionFilter } from "./collection-filter";
import { ContactBand } from "./contact-band";
import { PageHero } from "./page-hero";
import "./collection-page.css";

type Kind = "proyectos" | "articulos";

// Plantilla de Proyectos y Artículos: encabezado dividido, filtro por servicio
// (solo con dos o más servicios publicados), lista y cierre propio.
export function CollectionPage({
  kind,
  services,
  children,
}: {
  kind: Kind;
  services: readonly (string | undefined)[];
  children: ReactNode;
}) {
  const content = collections[kind];
  const listId = `${kind}-lista`;
  const options = [...new Set(services.filter(Boolean) as string[])]
    .filter((slug) => serviceShortNames[slug])
    .map((slug) => ({ value: slug, label: serviceShortNames[slug] }));
  return (
    <main id="contenido" className={`collection collection--${kind}`}>
      <PageHero
        name={content.name}
        title={content.title}
        intro={content.intro}
        split
      />
      <section className="container collection-body" aria-label={content.name}>
        {options.length > 1 && (
          <CollectionFilter
            target={listId}
            label={`Filtrar ${content.name.toLowerCase()} por servicio`}
            allLabel={collections.filterAll}
            options={options}
          />
        )}
        <div id={listId} className="collection-list">
          {children}
        </div>
      </section>
      <ContactBand
        before={content.closing.before}
        highlight={content.closing.highlight}
        text={content.closing.text}
      />
    </main>
  );
}

export function CollectionEmpty({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="collection-empty">
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
