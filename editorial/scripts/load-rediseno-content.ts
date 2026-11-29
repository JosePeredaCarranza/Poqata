// Carga el contenido aprobado del rediseño 2026 en Payload local (idempotente).
// - Publica Mannucci y Paula Pereda con sus capturas autorizadas por el cliente.
// - Actualiza los textos de Inicio y Servicios a los aprobados en Figma.
// Uso: npm --prefix editorial run content:rediseno -- <carpeta con las capturas .webp>
// No crea usuarios ni toca otros registros; si un proyecto existe, lo actualiza.
import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { getPayload } from "payload";
import config from "../src/payload.config";

const folder = resolve(process.argv[2] ?? "");
const payload = await getPayload({ config });
const rights =
  "Captura del sitio publicado por el cliente. Uso en el sitio de Poqata autorizado por el cliente.";

const paragraph = (text: string) => ({
  root: {
    type: "root",
    format: "",
    indent: 0,
    version: 1,
    direction: "ltr",
    children: [
      {
        type: "paragraph",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr",
        textFormat: 0,
        children: [{ type: "text", text, format: 0, detail: 0, mode: "normal", style: "", version: 1 }],
      },
    ],
  },
});

async function media(file: string, title: string, alt: string) {
  const found = await payload.find({
    collection: "media",
    where: { title: { equals: title } },
    limit: 1,
    overrideAccess: true,
  });
  if (found.docs[0]) return found.docs[0].id;
  const data = readFileSync(resolve(folder, file));
  const doc = await payload.create({
    collection: "media",
    overrideAccess: true,
    data: { title, alt, rights, approved: true },
    file: { data, mimetype: "image/webp", name: basename(file), size: data.length },
  });
  return doc.id;
}

async function project(data: Record<string, unknown> & { slug: string }) {
  const found = await payload.find({
    collection: "projects",
    where: { slug: { equals: data.slug } },
    limit: 1,
    overrideAccess: true,
    draft: true,
  });
  const values = { ...data, approvedForPublication: true, _status: "published" as const };
  if (found.docs[0])
    await payload.update({ collection: "projects", id: found.docs[0].id, data: values, overrideAccess: true });
  else await payload.create({ collection: "projects", data: values as never, overrideAccess: true });
}

async function page(key: string, content: string) {
  const found = await payload.find({
    collection: "pages",
    where: { key: { equals: key } },
    limit: 1,
    overrideAccess: true,
  });
  const doc = found.docs[0];
  if (!doc) throw new Error(`Falta el destino ${key}.`);
  if (doc.content === content && doc._status === "published") return;
  await payload.update({
    collection: "pages",
    id: doc.id,
    data: { content, _status: "published" },
    overrideAccess: true,
  });
}

const waiting =
  "Pronto compartiremos los resultados de este proyecto, cuando el cliente los confirme.";

await project({
  slug: "mannucci",
  title: "Mannucci",
  summary:
    "Sitio para un concesionario Audi y Volkswagen en Trujillo: modelos con precios, cotización, citas de posventa y atención por WhatsApp.",
  nature: "Cliente",
  relatedServiceSlug: "desarrollo-web",
  industry: "Automotriz",
  siteUrl: "https://www.mannucci.com.pe",
  image: await media(
    "mannucci-escritorio.webp",
    "Mannucci · escritorio",
    "Página de inicio del sitio de Mannucci con una camioneta Volkswagen Amarok en un camino de montaña",
  ),
  mobileImage: await media(
    "mannucci-movil.webp",
    "Mannucci · móvil",
    "Vista móvil del sitio de Mannucci con la sección de mantenimiento de vehículos",
  ),
  facts: [
    { label: "Cliente", value: "Mannucci" },
    { label: "Rubro", value: "Concesionario automotriz" },
    { label: "Ciudad", value: "Trujillo" },
    { label: "Marcas", value: "Audi · Volkswagen" },
  ],
  context:
    "Concesionario autorizado de Audi y Volkswagen en Trujillo que necesitaba presentar sus modelos, recibir solicitudes de cotización y canalizar las citas de posventa desde un solo sitio.",
  developedTitle: "Un sitio que reúne venta, posventa y contacto para dos marcas.",
  developed: paragraph(
    "Páginas por marca con acceso a posventa y cotización, fichas de modelos destacados con precios en dólares y soles, agenda de citas de servicio, contacto por WhatsApp por marca, información de financiamiento y páginas legales con Libro de Reclamaciones.",
  ),
  features: [
    "Páginas por marca",
    "Modelos con precios",
    "Citas de posventa",
    "WhatsApp por marca",
    "Financiamiento",
    "Libro de Reclamaciones",
  ].map((text) => ({ text })),
  evidence: waiting,
});

await project({
  slug: "paula-pereda",
  title: "Paula Pereda",
  summary:
    "Portafolio para una creadora de contenido freelance: servicios, proyectos por industria, recursos descargables y formulario de cotización.",
  nature: "Cliente",
  relatedServiceSlug: "desarrollo-web",
  industry: "Marca personal",
  image: await media(
    "paula-pereda-escritorio.webp",
    "Paula Pereda · escritorio",
    "Página de inicio del portafolio de Paula Pereda, creadora de contenido freelance",
  ),
  facts: [
    { label: "Cliente", value: "Paula Pereda" },
    { label: "Rubro", value: "Creadora de contenido freelance" },
  ],
  context:
    "Portafolio para una creadora de contenido freelance: servicios, proyectos por industria, recursos descargables y formulario de cotización.",
  developed: paragraph(
    "Servicios, proyectos por industria, recursos descargables y formulario de cotización.",
  ),
  evidence: waiting,
});

await page(
  "inicio",
  "Desarrollamos software a medida para resolver necesidades empresariales. Primero escuchamos; después proponemos.",
);
await page(
  "servicios",
  "Cada solución la definimos contigo, según lo que tu negocio necesita.",
);

console.log("Contenido del rediseño cargado y publicado.");
process.exit(0);
