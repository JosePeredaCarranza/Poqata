import { nodeSqliteRepository } from "../../../lib/db";
import { readDraft, writeDraft } from "../../../lib/draft-repository";
import { getField, HOME_FIELD, validateDraftInput } from "../../../lib/editorial";
import { getLocalD1Draft, localD1Request, usesLocalD1 } from "../../../lib/local-d1";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "no-store, private",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

function localRequest(request: Request, mutation = false) {
  if (process.env.NODE_ENV !== "development" || process.env.CMS_LOCAL_ONLY !== "1") return false;
  const url = new URL(request.url);
  const host = request.headers.get("host");
  const port = process.env.CMS_LOCAL_PORT ?? "3100";
  if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.port !== port) return false;
  if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return false;
  if (mutation) {
    if (request.headers.get("origin") !== "http://" + host) return false;
    const site = request.headers.get("sec-fetch-site");
    if (site && site !== "same-origin") return false;
  }
  return true;
}

export async function GET(request: Request) {
  if (!localRequest(request)) return Response.json({ error: "Acceso local requerido." }, { status: 403, headers });
  const url = new URL(request.url);
  const pageKey = url.searchParams.get("pageKey") ?? HOME_FIELD.pageKey;
  const fieldKey = url.searchParams.get("fieldKey") ?? HOME_FIELD.fieldKey;
  if (!getField(pageKey, fieldKey)) return Response.json({ error: "Página o campo no admitido." }, { status: 400, headers });
  try {
    const draft = usesLocalD1()
      ? await getLocalD1Draft(pageKey, fieldKey)
      : await readDraft(nodeSqliteRepository(), pageKey, fieldKey);
    return Response.json(draft, { headers });
  } catch {
    return Response.json({ error: "No se pudo leer el borrador local." }, { status: 500, headers });
  }
}

export async function PUT(request: Request) {
  if (!localRequest(request, true)) return Response.json({ error: "Acceso local requerido." }, { status: 403, headers });
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return Response.json({ error: "Se requiere JSON." }, { status: 415, headers });
  }
  if (Number(request.headers.get("content-length")) > 4096) {
    return Response.json({ error: "Solicitud demasiado grande." }, { status: 413, headers });
  }
  try {
    const raw = await request.text();
    if (raw.length > 4096) return Response.json({ error: "Solicitud demasiado grande." }, { status: 413, headers });
    const parsed = validateDraftInput(JSON.parse(raw));
    if (!parsed.ok) return Response.json({ error: parsed.message }, { status: 400, headers });
    if (usesLocalD1()) {
      const response = await localD1Request("/draft", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      return Response.json(await response.json(), { status: response.status, headers });
    }
    const repository = nodeSqliteRepository();
    const saved = await writeDraft(repository, parsed.pageKey, parsed.fieldKey, parsed.content, parsed.expectedVersion);
    if (!saved) return Response.json(
      { error: "Otra edición guardó una revisión más reciente.", current: await readDraft(repository, parsed.pageKey, parsed.fieldKey) },
      { status: 409, headers },
    );
    return Response.json(saved, { headers });
  } catch (error) {
    if (error instanceof SyntaxError) return Response.json({ error: "JSON inválido." }, { status: 400, headers });
    return Response.json({ error: "No se pudo guardar. Conserva el texto y vuelve a intentar." }, { status: 500, headers });
  }
}
