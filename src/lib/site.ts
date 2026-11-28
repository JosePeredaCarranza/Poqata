export const siteName = "Poqata";
export const siteDescription =
  "Desarrollo web, sistemas empresariales personalizados y aplicaciones móviles. Software a medida para necesidades reales de tu negocio.";
export const siteUrl = (
  process.env.SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");
export const basePath = process.env.BASE_PATH || "";

export function pageMetadata(title: string, description: string, path: string) {
  return {
    title: { absolute: `${title} | Poqata` },
    description,
    alternates: { canonical: `${siteUrl}${path}` },
    openGraph: {
      title: `${title} | Poqata`,
      description,
      url: `${siteUrl}${path}`,
    },
  };
}

// Número operativo pendiente: sin WHATSAPP_NUMBER (solo dígitos, con código de
// país) los botones y enlaces de WhatsApp no se muestran.
const whatsappNumber = (process.env.WHATSAPP_NUMBER || "").replace(/\D/g, "");
export const whatsappUrl = whatsappNumber
  ? `https://wa.me/${whatsappNumber}`
  : null;
