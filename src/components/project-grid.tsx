import { projectTags } from "@/lib/projects";
import type { Project } from "@/lib/publications";
import { ProjectCard } from "./project-card";
import "./project-grid.css";

export function ProjectGrid({
  projects,
  id,
  headingLevel = "h3",
}: {
  projects: readonly Project[];
  id?: string;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <div className="project-grid" id={id}>
      {projects.map((project) => (
        <div
          key={project.slug}
          data-service={project.relatedServiceSlug || "otros"}
        >
          <ProjectCard
            href={`/proyectos/${project.slug}/`}
            headingLevel={headingLevel}
            title={project.title}
            summary={project.summary}
            tags={projectTags(project)}
            image={{
              ...project.image,
              sizes: "(max-width: 1199px) 100vw, 708px",
            }}
          />
        </div>
      ))}
    </div>
  );
}
