import type { TechnicalArticle } from "@/lib/publications";
import { services } from "@/lib/commercial-content";
import { Breadcrumbs } from "./breadcrumbs";
import { TextLink } from "./text-link";
import { PublicRichTextView } from "./public-rich-text";
import "./page-hero.css";
import "./collection-note.css";
import "./article-detail.css";

export function ArticleDetail({ article }: { article: TechnicalArticle }) {
  const service = services.find(
    (item) => item.slug === article.relatedServiceSlug,
  );
  return (
    <main id="contenido" className="container article-detail">
      <Breadcrumbs
        items={[
          { label: "Artículos técnicos", href: "/articulos/" },
          { label: article.title },
        ]}
      />
      <header className="page-hero">
        <p className="label">{article.topic}</p>
        <h1>{article.title}</h1>
        <p className="lead">
          {article.author} ·{" "}
          <time dateTime={article.publishedAt}>{article.publishedAt}</time>
        </p>
      </header>
      <div className="article-layout">
        <article className="panel article-body">
          <h2>{article.question}</h2>
          {article.body && (
            <div className="public-rich-text">
              <PublicRichTextView nodes={article.body} />
            </div>
          )}
          {article.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
          <section>
            <h2>Fuentes y revisión</h2>
            <ul>
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} rel="noreferrer">
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </article>
        {service && (
          <aside className="panel article-related">
            <p className="label">SERVICIO RELACIONADO</p>
            <h2>{service.name}</h2>
            <TextLink href={`/servicios/${service.slug}/`}>
              Explorar servicio
            </TextLink>
          </aside>
        )}
      </div>
      <div className="collection-note">
        <TextLink href="/articulos/">Volver a artículos técnicos</TextLink>
      </div>
    </main>
  );
}
