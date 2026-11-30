import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
export const publicationRoot = resolve(root, "editorial/.data/publication");
const destinations = JSON.parse(
  readFileSync(resolve(root, "content/editorial-destinations.json"), "utf8"),
);
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");

export function normalizeRichText(value) {
  let count = 0;
  function node(input, depth = 0) {
    if (!input || typeof input !== "object" || depth > 12 || ++count > 5000)
      throw new Error("Contenido enriquecido fuera de los límites admitidos.");
    const type = input.type;
    if (type === "text")
      return {
        type: "text",
        text: String(input.text || ""),
        format: Number(input.format || 0) & 127,
      };
    if (type === "linebreak") return { type: "linebreak" };
    if (type === "horizontalrule") return { type: "rule" };
    const supported = {
      root: "root",
      paragraph: "paragraph",
      heading: "heading",
      quote: "quote",
      link: "link",
      autolink: "link",
      list: "list",
      listitem: "listitem",
    };
    if (!supported[type])
      throw new Error(
        `Nodo enriquecido no admitido para publicación estática: ${type}`,
      );
    const result = {
      type: supported[type],
      children: (input.children || []).map((child) => node(child, depth + 1)),
    };
    if (type === "heading") result.tag = input.tag === "h3" ? "h3" : "h2";
    if (type === "list") result.tag = input.listType === "number" ? "ol" : "ul";
    if (result.type === "link") {
      const url = input.fields?.url ?? input.url;
      if (
        typeof url !== "string" ||
        (!/^https?:\/\//i.test(url) && !/^\/(?!\/)/.test(url))
      )
        throw new Error("Enlace no seguro en el texto enriquecido.");
      result.url = url;
    }
    return result;
  }
  return node(value?.root || { type: "root", children: [] }).children;
}

export async function captureSnapshot(
  origin = process.env.PAYLOAD_SERVER_URL || "http://127.0.0.1:3200",
) {
  const base = new URL(origin);
  if (
    base.protocol !== "http:" ||
    !["127.0.0.1", "localhost"].includes(base.hostname) ||
    base.pathname !== "/" ||
    !base.port
  )
    throw new Error("El snapshot debe obtenerse de Payload local.");
  async function request(path) {
    const response = await fetch(new URL(path, base), {
      signal: AbortSignal.timeout(60000),
      redirect: "error",
    });
    if (!response.ok)
      throw new Error(`Payload devolvió ${response.status} para ${path}`);
    return response;
  }
  async function published(collection) {
    const result = [];
    for (let page = 1; page <= 100; page++) {
      const response = await request(
        `/api/${collection}?draft=false&depth=0&limit=100&page=${page}&sort=id&where[_status][equals]=published`,
      );
      const data = await response.json();
      if (!Array.isArray(data.docs))
        throw new Error("Respuesta editorial no válida.");
      result.push(...data.docs.filter((doc) => doc._status === "published"));
      if (!data.hasNextPage) return result;
    }
    throw new Error("El catálogo supera el límite local de exportación.");
  }
  const pages = (await published("pages"))
    .map((doc) => {
      const destination = destinations.find((item) => item.key === doc.key);
      if (
        !destination ||
        doc.route !== destination.route ||
        doc.fieldKey !== destination.fieldKey ||
        typeof doc.content !== "string" ||
        !doc.content.trim() ||
        doc.content.length > 280
      )
        throw new Error("Destino publicado no válido.");
      return {
        key: doc.key,
        fieldKey: doc.fieldKey,
        content: doc.content,
        sourceId: doc.id,
        updatedAt: doc.updatedAt,
      };
    })
    .sort((a, b) => a.key.localeCompare(b.key));
  if (pages.length !== 7 || new Set(pages.map((page) => page.key)).size !== 7)
    throw new Error(
      "Se requieren los siete destinos publicados. La compilación anterior permanece intacta.",
    );
  const media = [];
  const assets = join(publicationRoot, "assets");
  mkdirSync(assets, { recursive: true });
  async function image(id) {
    const cached = media.find((item) => item.sourceId === id);
    if (cached) return cached;
    const record = await (await request(`/api/media/${id}?depth=0`)).json();
    if (
      !record.approved ||
      !record.alt ||
      !["image/png", "image/jpeg", "image/webp"].includes(record.mimeType)
    )
      throw new Error(
        "La imagen debe estar aprobada y tener texto alternativo.",
      );
    const url = new URL(record.url, base);
    if (
      url.origin !== base.origin ||
      !url.pathname.startsWith("/api/media/file/")
    )
      throw new Error(
        "La imagen no pertenece al almacenamiento local de Payload.",
      );
    const response = await request(url.pathname);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > 8 * 1024 * 1024)
      throw new Error("Imagen vacía o demasiado grande.");
    const sha256 = digest(bytes),
      extension = {
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/webp": "webp",
      }[record.mimeType];
    const filename = `${sha256}.${extension}`;
    const path = join(assets, filename);
    if (!existsSync(path)) writeFileSync(path, bytes, { flag: "wx" });
    const result = {
      sourceId: id,
      filename,
      sha256,
      src: `/media/${filename}`,
      alt: record.alt,
      width: record.width || 1200,
      height: record.height || 800,
    };
    media.push(result);
    return result;
  }
  // Campos del rediseño 2026: solo se exportan cuando tienen contenido.
  const clean = (value, max) =>
    typeof value === "string" && value.trim()
      ? value.trim().slice(0, max)
      : undefined;
  async function projectExtras(doc) {
    const extras = {};
    const service = clean(doc.relatedServiceSlug, 80);
    if (service) {
      if (!destinations.some((item) => item.route === `/servicios/${service}`))
        throw new Error("Servicio relacionado no válido.");
      extras.relatedServiceSlug = service;
    }
    const industry = clean(doc.industry, 60);
    if (industry) extras.industry = industry;
    const siteUrl = clean(doc.siteUrl, 300);
    if (siteUrl) {
      if (!/^https:\/\/[^\s]+$/.test(siteUrl))
        throw new Error("El enlace del proyecto debe ser HTTPS.");
      extras.siteUrl = siteUrl;
    }
    const facts = (doc.facts || [])
      .map((fact) => ({
        label: clean(fact.label, 40),
        value: clean(fact.value, 80),
      }))
      .filter((fact) => fact.label && fact.value);
    if (facts.length) extras.facts = facts;
    if (doc.mobileImage) {
      const asset = await image(
        typeof doc.mobileImage === "object"
          ? doc.mobileImage.id
          : doc.mobileImage,
      );
      extras.mobileImage = {
        src: asset.src,
        alt: asset.alt,
        width: asset.width,
        height: asset.height,
      };
    }
    const developedTitle = clean(doc.developedTitle, 120);
    if (developedTitle) extras.developedTitle = developedTitle;
    const features = (doc.features || [])
      .map((feature) => clean(feature.text, 60))
      .filter(Boolean);
    if (features.length) extras.features = features;
    return extras;
  }
  const projects = [];
  for (const doc of await published("projects")) {
    if (!doc.approvedForPublication)
      throw new Error("Proyecto publicado sin revisión de contenido.");
    const asset = await image(
      typeof doc.image === "object" ? doc.image.id : doc.image,
    );
    projects.push({
      slug: doc.slug,
      title: doc.title,
      summary: doc.summary,
      nature: doc.nature,
      image: {
        src: asset.src,
        alt: asset.alt,
        width: asset.width,
        height: asset.height,
      },
      context: doc.context,
      developed: "",
      developedBody: normalizeRichText(doc.developed),
      evidence: doc.evidence || "",
      ...(await projectExtras(doc)),
      updatedAt: doc.updatedAt,
    });
  }
  const articles = (await published("articles")).map((doc) => {
    if (!doc.approvedForPublication)
      throw new Error("Artículo publicado sin revisión de contenido.");
    return {
      slug: doc.slug,
      title: doc.title,
      topic: doc.topic,
      author: doc.authorName,
      publishedAt: doc.publishedAt,
      question: doc.summary,
      summary: doc.summary,
      sections: [],
      body: normalizeRichText(doc.body),
      sources: (doc.sources || []).map((source) => ({
        title: source.title,
        url: source.url,
      })),
      relatedServiceSlug: doc.relatedServiceSlug || "",
      updatedAt: doc.updatedAt,
    };
  });
  for (const doc of [...articles, ...projects])
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(doc.slug))
      throw new Error("Slug no válido.");
  articles.sort((a, b) => a.slug.localeCompare(b.slug));
  projects.sort((a, b) => a.slug.localeCompare(b.slug));
  media.sort((a, b) => a.filename.localeCompare(b.filename));
  // Datos del titular (global legal-info, lectura pública).
  const legalRecord = await (
    await request("/api/globals/legal-info?depth=0")
  ).json();
  const legal = Object.fromEntries(
    [
      ["businessName", 160],
      ["ruc", 11],
      ["fiscalAddress", 240],
      ["privacyEmail", 254],
      ["dataBankRegistration", 160],
    ]
      .map(([key, max]) => [key, clean(legalRecord?.[key], max)])
      .filter(([, value]) => value),
  );
  const content = {
    schemaVersion: 2,
    source: "payload",
    pages,
    articles,
    projects,
    media,
    ...(Object.keys(legal).length ? { legal } : {}),
  };
  const contentHash = digest(JSON.stringify(content));
  const snapshot = {
    ...content,
    revisionId: `payload-${contentHash}`,
    contentHash,
  };
  const snapshots = join(publicationRoot, "snapshots");
  mkdirSync(snapshots, { recursive: true });
  const path = join(snapshots, `${snapshot.revisionId}.json`),
    text = JSON.stringify(snapshot) + "\n";
  if (existsSync(path) && readFileSync(path, "utf8") !== text)
    throw new Error(
      "La revisión inmutable no coincide con el snapshot anterior.",
    );
  if (!existsSync(path)) writeFileSync(path, text, { flag: "wx" });
  return {
    revisionId: snapshot.revisionId,
    contentHash,
    snapshotPath: path,
    pages: pages.length,
    articles: articles.length,
    projects: projects.length,
    media: media.length,
  };
}
if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  try {
    console.log(JSON.stringify(await captureSnapshot(), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
