import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { startStaticServer } from "../../scripts/static-server.mjs";

const root = resolve("out");
const routes = [
  "/",
  "/servicios/",
  "/servicios/desarrollo-web/",
  "/servicios/sistemas-empresariales-personalizados/",
  "/servicios/aplicaciones-moviles/",
  "/nosotros/",
  "/contacto/",
  "/proyectos/",
  "/articulos/",
  "/privacidad/",
  "/cookies/",
  "/libro-de-reclamaciones/",
];
const server = await startStaticServer(root);
const results = [];
try {
  for (const route of routes) {
    const response = await fetch(server.origin + route);
    assert.equal(response.status, 200, route);
    const html = await response.text();
    assert.equal(
      (html.match(/<h1[\s>]/g) ?? []).length,
      1,
      `Un h1 en ${route}`,
    );
    assert.match(html, /<title>[^<]+/);
    assert.match(html, /name="description"/);
    for (const match of html.matchAll(/href="(\/[^"#?]*)"/g)) {
      if (match[1].startsWith("/_next/")) continue;
      assert.equal(
        (await fetch(server.origin + match[1])).status,
        200,
        `${route} → ${match[1]}`,
      );
    }
    results.push({ route, status: response.status });
  }
  for (const route of [
    "/ruta-inexistente/",
    "/proyectos/no-publicado/",
    "/articulos/retirado/",
    "/textos/inicio/",
  ]) {
    const response = await fetch(server.origin + route);
    assert.equal(response.status, 404);
    assert.match(await response.text(), /No encontramos esta página/);
    results.push({ route, status: 404 });
  }
  const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
  for (const route of routes)
    assert.ok(sitemap.includes(route === "/" ? "<loc>" : route));
  function files(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? files(join(directory, entry.name))
        : [join(directory, entry.name)],
    );
  }
  const text = files(root)
    .filter((file) => /\.(html|js|json|txt|xml)$/.test(file))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  for (const privateText of [
    "BORRADOR_PRIVADO_POSTERIOR",
    "CMS_D1_URL",
    "editorial_approvals",
    "PLANTILLA DE ESTRUCTURA",
    "[Título específico del artículo]",
    "[Título de proyecto aprobado]",
    // Marcadores de diseño del rediseño 2026 que nunca se publican.
    "Borrador basado en el sitio publicado",
    "[Completar con resultados",
    "Pendiente de completar",
    "Desde Payload",
    "[Referencias verificables",
  ])
    assert.ok(!text.includes(privateText), privateText);
  mkdirSync("agente/output/playwright", { recursive: true });
  writeFileSync(
    "agente/output/playwright/static-verification.json",
    JSON.stringify(
      {
        result: "compilación local verificada",
        routes: results,
        privateContentExcluded: true,
        fictionalDetailsEmitted: false,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    `Verificadas ${routes.length} rutas públicas, enlaces internos y 4 respuestas 404. Sin borradores ni fichas ficticias.`,
  );
} finally {
  await server.close();
}
