import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { services } from "@/lib/commercial-content";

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
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
