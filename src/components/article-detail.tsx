import Link from "next/link";
import {
  articleDetail,
  collections,
  services,
} from "@/lib/commercial-content";
import { publishedContent } from "@/lib/published-content";
import type { TechnicalArticle } from "@/lib/publications";
import { Action } from "./action";
import { ArticleCard } from "./article-card";
import { Breadcrumbs } from "./breadcrumbs";
import { ContactBand } from "./contact-band";
import { PublicRichTextView } from "./public-rich-text";
import { TagList } from "./tag";
import "./public-rich-text.css";
import "./article-detail.css";

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("es-PE", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(date);
};

// Detalle de artículo · Figma 2139:1280.
export function ArticleDetail({ article }: { article: TechnicalArticle }) {
  const service = services.find(
    (item) => item.slug === article.relatedServiceSlug,
  );
  const others = (publishedContent()?.articles ?? [])
    .filter((item) => item.slug !== article.slug)
    .slice(0, 2);
  const { closing } = collections.articulos;
  return (
    <main id="contenido" className="article-detail">
      <header className="container article-hero">
        <Breadcrumbs
          items={[
            { label: "Artículos técnicos", href: "/articulos/" },
            { label: article.title },
          ]}
        />
        <TagList items={[article.topic]} />
        <h1>{article.title}</h1>
        <p className="article-hero-intro">
          {article.summary || article.question}
        </p>
        <p className="article-meta">
          <span>{article.author}</span>
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
          {article.sources.length > 0 && <span>{articleDetail.reviewed}</span>}
        </p>
      </header>

      <div className="container article-body-wrap">
        <div className="article-layout">
          <article className="article-body">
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
            {article.sources.length > 0 && (
              <section>
                <h2>{articleDetail.sources}</h2>
                <ul className="article-sources">
                  {article.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} rel="noreferrer">
                        {source.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <Link href="/articulos/" className="article-back">
              <span aria-hidden="true">&larr;</span> {articleDetail.back}
            </Link>
          </article>
          {service && (
            <aside
              className="article-related"
              aria-labelledby="servicio-relacionado"
            >
              <p>{articleDetail.relatedLabel}</p>
              <h2 id="servicio-relacionado">{service.name}</h2>
              <p className="article-related-text">{service.card}</p>
              <Action href={`/servicios/${service.slug}/`} variant="secondary">
                {articleDetail.relatedAction}
              </Action>
            </aside>
          )}
        </div>
      </div>

      {others.length > 0 && (
        <section
          className="container article-others"
          aria-labelledby="otros-articulos"
        >
          <h2 id="otros-articulos" className="t-subtitle">
            {articleDetail.others}
          </h2>
          <div className="article-grid">
            {others.map((item) => (
              <ArticleCard
                key={item.slug}
                href={`/articulos/${item.slug}/`}
                topic={item.topic}
                title={item.title}
                summary={item.summary || item.question}
                author={item.author}
              />
            ))}
          </div>
        </section>
      )}

      <ContactBand before={closing.before} highlight={closing.highlight} />
    </main>
  );
}
