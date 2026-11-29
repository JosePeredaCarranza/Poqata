import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { services } from "@/lib/commercial-content";
import { publishedContent } from "@/lib/published-content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/servicios/",
    ...services.map((item) => `/servicios/${item.slug}/`),
    "/proyectos/",
    "/nosotros/",
    "/contacto/",
    "/articulos/",
    "/privacidad/",
    "/cookies/",
    "/libro-de-reclamaciones/",
    ...(publishedContent()?.projects || []).map(
      (item) => `/proyectos/${item.slug}/`,
    ),
    ...(publishedContent()?.articles || []).map(
      (item) => `/articulos/${item.slug}/`,
    ),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
