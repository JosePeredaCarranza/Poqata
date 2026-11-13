import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/publication-detail";
import { publishedContent } from "@/lib/published-content";
import { pageMetadata } from "@/lib/site";
export const dynamicParams = false;
export function generateStaticParams() {
  return (publishedContent()?.projects || []).map((project) => ({
    slug: project.slug,
  }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = publishedContent()?.projects.find(
    (item) => item.slug === slug,
  );
  return project
    ? pageMetadata(project.title, project.summary, `/proyectos/${slug}/`)
    : {};
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = publishedContent()?.projects.find(
    (item) => item.slug === slug,
  );
  if (!project) notFound();
  return <ProjectDetail project={project} />;
}
