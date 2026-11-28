import { services } from "./commercial-content";
import { publishedContent } from "./published-content";
import type { Project } from "./publications";

export function publishedProjects(): Project[] {
  return publishedContent()?.projects ?? [];
}

export function serviceName(slug?: string) {
  return services.find((service) => service.slug === slug)?.name;
}

// Etiquetas de la tarjeta: servicio relacionado e industria (Payload).
export function projectTags(project: Project) {
  return [serviceName(project.relatedServiceSlug), project.industry];
}

export function projectsForService(slug: string) {
  return publishedProjects().filter(
    (project) => project.relatedServiceSlug === slug,
  );
}
