import { createServer } from "node:http";
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const mime = {
  ".html": "text/html; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml",
  ".ttf": "font/ttf", ".woff2": "font/woff2", ".png": "image/png",
};

export async function startStaticServer(directory, port = 0) {
  const root = realpathSync(directory);
  const server = createServer((request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") { response.writeHead(405).end(); return; }
    let pathname;
    try { pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname); }
    catch { response.writeHead(400).end(); return; }
    let candidate = resolve(root, "." + pathname);
    if (!candidate.startsWith(root + sep) && candidate !== root) { response.writeHead(404).end(); return; }
    // Igual que GitHub Pages sin barra final: /ruta -> ruta.html; carpeta -> index.html.
    const isFile = (path) => existsSync(path) && statSync(path).isFile();
    if (!isFile(candidate) && isFile(candidate + ".html")) candidate += ".html";
    else if (existsSync(candidate) && statSync(candidate).isDirectory()) candidate = resolve(candidate, "index.html");
    const found = existsSync(candidate) && statSync(candidate).isFile();
    if (!found) candidate = resolve(root, "404.html");
    if (!existsSync(candidate)) { response.writeHead(404).end(); return; }
    const target = realpathSync(candidate);
    if (!target.startsWith(root + sep) || !statSync(target).isFile()) { response.writeHead(404).end(); return; }
    const extension = target.slice(target.lastIndexOf("."));
    response.writeHead(found ? 200 : 404, { "Content-Type": mime[extension] ?? "application/octet-stream", "Cache-Control": "no-store" });
    if (request.method === "HEAD") response.end();
    else response.end(readFileSync(target));
  });
  await new Promise((done, reject) => { server.once("error", reject); server.listen(port, "127.0.0.1", done); });
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((done) => server.close(done)),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const directory = resolve(process.cwd(), process.argv[2] ?? "out");
  const server = await startStaticServer(directory, 3180);
  console.log(`Sitio estático local: ${server.origin}`);
}
