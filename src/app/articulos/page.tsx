import { ArticleCard } from "@/components/article-card";
import { ArticleFeatured } from "@/components/article-featured";
import { CollectionEmpty, CollectionPage } from "@/components/collection-page";
import { collections } from "@/lib/commercial-content";
import { publishedContent } from "@/lib/published-content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Artículos técnicos",
  collections.articulos.intro,
  "/articulos/",
);

// Artículos técnicos · Figma 2139:1135. El más reciente va destacado; la
// tarjeta "Próximamente" completa la retícula (y es el estado vacío).
export default function ArticlesPage() {
  const content = collections.articulos;
  const articles = [...(publishedContent()?.articles ?? [])].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
  const [featured, ...rest] = articles;
  return (
    <CollectionPage
      kind="articulos"
      services={articles.map((a) => a.relatedServiceSlug)}
    >
      {featured && (
        <div data-service={featured.relatedServiceSlug || "otros"}>
          <ArticleFeatured article={featured} />
        </div>
      )}
      <div className="article-grid">
        {rest.map((article) => (
          <div
            key={article.slug}
            data-service={article.relatedServiceSlug || "otros"}
          >
            <ArticleCard
              href={`/articulos/${article.slug}/`}
              topic={article.topic}
              title={article.title}
              summary={article.summary || article.question}
              author={article.author}
              headingLevel="h2"
            />
          </div>
        ))}
        <CollectionEmpty title={content.emptyTitle} text={content.emptyText} />
      </div>
    </CollectionPage>
  );
}
