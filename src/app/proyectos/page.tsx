import { CollectionPage } from "@/components/collection-page";
import { collections } from "@/lib/commercial-content";
import { pageMetadata } from "@/lib/site";
import { publishedContent } from "@/lib/published-content";
export const metadata = pageMetadata(
  "Proyectos",
  collections.proyectos.intro,
  "/proyectos/",
);
export default function ProjectsPage() {
  return (
    <CollectionPage
      kind="proyectos"
      entries={publishedContent()?.projects || []}
    />
  );
}
