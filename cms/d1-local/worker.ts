import { d1Repository, type D1DatabaseBinding } from "../lib/d1-repository";
import { readDraft, writeDraft } from "../lib/draft-repository";
import { getField, validateDraftInput } from "../lib/editorial";

type Env = { DB: D1DatabaseBinding };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.pathname !== "/draft") {
      return Response.json({ error: "Prueba local únicamente." }, { status: 404 });
    }
    const repository = d1Repository(env.DB);
    if (request.method === "GET") {
      const pageKey = url.searchParams.get("pageKey") ?? "";
      const fieldKey = url.searchParams.get("fieldKey") ?? "";
      if (!getField(pageKey, fieldKey)) return Response.json({ error: "Campo no admitido." }, { status: 400 });
      return Response.json(await readDraft(repository, pageKey, fieldKey));
    }
    if (request.method === "PUT") {
      let input: unknown;
      try { input = await request.json(); }
      catch { return Response.json({ error: "JSON inválido." }, { status: 400 }); }
      const parsed = validateDraftInput(input);
      if (!parsed.ok) return Response.json({ error: parsed.message }, { status: 400 });
      const saved = await writeDraft(repository, parsed.pageKey, parsed.fieldKey, parsed.content, parsed.expectedVersion);
      return saved ? Response.json(saved) : Response.json({ error: "Conflicto de revisión.", current: await readDraft(repository, parsed.pageKey, parsed.fieldKey) }, { status: 409 });
    }
    return new Response(null, { status: 405 });
  },
};
