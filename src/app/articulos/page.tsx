import { CollectionPage } from "@/components/collection-page";
import { collections } from "@/lib/commercial-content";
import { pageMetadata } from "@/lib/site";
import { publishedContent } from "@/lib/published-content";
export const metadata = pageMetadata(
  "Artículos técnicos",
  collections.articulos.intro,
  "/articulos/",
);
export default function ArticlesPage() {
  return (
    <CollectionPage
      kind="articulos"
      entries={(publishedContent()?.articles || []).map((article) => ({
        ...article,
        summary: article.summary || article.question,
      }))}
    />
  );
}
