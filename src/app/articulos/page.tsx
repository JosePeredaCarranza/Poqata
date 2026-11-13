import { CollectionPage } from "@/components/commercial";
import { collections } from "@/lib/commercial-content";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Artículos técnicos",
  collections.articulos.intro,
  "/articulos/",
);
export default function ArticlesPage() {
  return <CollectionPage kind="articulos" />;
}
