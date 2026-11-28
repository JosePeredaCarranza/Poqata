import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/service-detail";
import { services } from "@/lib/commercial-content";
import { pageMetadata } from "@/lib/site";
import { publishedPage } from "@/lib/published-content";

export const dynamicParams = false;
export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  return service
    ? pageMetadata(service.name, service.intro, `/servicios/${slug}/`)
    : {};
}
export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();
  return (
    <ServiceDetail
      service={{ ...service, intro: publishedPage(service.key, service.intro) }}
    />
  );
}
