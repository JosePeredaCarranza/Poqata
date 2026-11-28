import { projectTags } from "@/lib/projects";
import type { Project } from "@/lib/publications";
import { ProjectCard } from "./project-card";
import "./project-grid.css";

export function ProjectGrid({ projects }: { projects: readonly Project[] }) {
  return (
    <div className="project-grid">
      {projects.map((project) => (
        <ProjectCard
          key={project.slug}
          href={`/proyectos/${project.slug}/`}
          title={project.title}
          summary={project.summary}
          tags={projectTags(project)}
          image={{
            ...project.image,
            sizes: "(max-width: 1199px) 100vw, 708px",
          }}
        />
      ))}
    </div>
  );
}
