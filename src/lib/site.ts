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

// WhatsApp operativo de Poqata (+51 932 316 704). WHATSAPP_NUMBER permite
// reemplazarlo en el build; vacío desactiva los botones de WhatsApp.
const whatsappNumber = (process.env.WHATSAPP_NUMBER ?? "51932316704").replace(
  /\D/g,
  "",
);
export const whatsappUrl = whatsappNumber
  ? `https://wa.me/${whatsappNumber}`
  : null;

// Google Analytics 4: sin GA_MEASUREMENT_ID no se carga nada, aunque se acepte.
export const gaMeasurementId = (process.env.GA_MEASUREMENT_ID || "").trim() || null;
