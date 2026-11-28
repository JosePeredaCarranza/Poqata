import { CollectionEmpty, CollectionPage } from "@/components/collection-page";
import { ProjectGrid } from "@/components/project-grid";
import { collections } from "@/lib/commercial-content";
import { publishedProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Proyectos",
  collections.proyectos.intro,
  "/proyectos/",
);

// Proyectos · Figma 2138:1214.
export default function ProjectsPage() {
  const projects = publishedProjects();
  const content = collections.proyectos;
  return (
    <CollectionPage
      kind="proyectos"
      services={projects.map((p) => p.relatedServiceSlug)}
    >
      {projects.length ? (
        <ProjectGrid projects={projects} headingLevel="h2" />
      ) : (
        <CollectionEmpty title={content.emptyTitle} text={content.emptyText} />
      )}
    </CollectionPage>
  );
}
