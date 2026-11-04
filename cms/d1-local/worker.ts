import { d1Repository, type D1DatabaseBinding } from "../lib/d1-repository";
import { readDraft, writeDraft } from "../lib/draft-repository";
import { getField, HOME_FIELD, validateDraftInput } from "../lib/editorial";

type Env = { DB: D1DatabaseBinding; CMS_ORIGIN?: string };
type ApprovalRow = {
  page_key: string; field_key: string; source_version: number;
  public_content: string; content_hash: string; approved_at: string;
};
type ImportRow = {
  page_key: string; field_key: string; draft_content: string;
  draft_version: number; updated_at: string;
};

const headers = { "Cache-Control": "no-store, private", "X-Robots-Tag": "noindex, nofollow" };
const json = (value: unknown, status = 200) => Response.json(value, { status, headers });
const approvalId = (row: ApprovalRow) => `${row.page_key}-${row.field_key}-v${row.source_version}-${row.content_hash}`;

async function sha256(content: string) {
  const bytes = new TextEncoder().encode(content);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function approved(row: ApprovalRow) {
  return {
    approvalId: approvalId(row), pageKey: row.page_key, fieldKey: row.field_key,
    sourceVersion: row.source_version, content: row.public_content,
    contentHash: row.content_hash, approvedAt: row.approved_at,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const expectedOrigin = env.CMS_ORIGIN ?? "http://127.0.0.1:3100";
    if (url.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(url.hostname) ||
      request.headers.get("host") !== url.host || request.headers.get("origin") !== expectedOrigin ||
      request.headers.get("x-poqata-local-cms") !== "1") {
      return json({ error: "Acceso local requerido." }, 403);
    }

    const repository = d1Repository(env.DB);
    try {
      if (url.pathname === "/draft" && request.method === "GET") {
        const pageKey = url.searchParams.get("pageKey") ?? "";
        const fieldKey = url.searchParams.get("fieldKey") ?? "";
        if (!getField(pageKey, fieldKey)) return json({ error: "Campo no admitido." }, 400);
        return json(await readDraft(repository, pageKey, fieldKey));
      }
      if (url.pathname === "/draft" && request.method === "PUT") {
        const parsed = validateDraftInput(await request.json());
        if (!parsed.ok) return json({ error: parsed.message }, 400);
        const saved = await writeDraft(repository, parsed.pageKey, parsed.fieldKey, parsed.content, parsed.expectedVersion);
        return saved ? json(saved) : json({ error: "Conflicto de revisión.", current: await readDraft(repository, parsed.pageKey, parsed.fieldKey) }, 409);
      }
      if (url.pathname === "/approval" && request.method === "POST") {
        const body = await request.json() as { expectedVersion?: unknown };
        const version = body?.expectedVersion;
        if (!Number.isSafeInteger(version) || (version as number) < 1) return json({ error: "Versión no válida." }, 400);
        const current = await readDraft(repository, HOME_FIELD.pageKey, HOME_FIELD.fieldKey);
        if (current.version !== version) return json({ error: "Revisión obsoleta.", currentVersion: current.version }, 409);
        const hash = await sha256(current.content);
        const result = await env.DB.prepare(
          "INSERT OR IGNORE INTO editorial_approvals (page_key, field_key, source_version, public_content, content_hash, approved_at) " +
          "SELECT page_key, field_key, draft_version, draft_content, ?, ? FROM editorial_texts " +
          "WHERE page_key = ? AND field_key = ? AND draft_version = ? AND draft_content = ?",
        ).bind(hash, new Date().toISOString(), HOME_FIELD.pageKey, HOME_FIELD.fieldKey, version as number, current.content).run();
        if (result.meta.changes !== 1) {
          const latest = await readDraft(repository, HOME_FIELD.pageKey, HOME_FIELD.fieldKey);
          if (latest.version !== version) return json({ error: "Revisión obsoleta.", currentVersion: latest.version }, 409);
        }
        const row = await env.DB.prepare(
          "SELECT page_key, field_key, source_version, public_content, content_hash, approved_at FROM editorial_approvals WHERE page_key = ? AND field_key = ? AND source_version = ?",
        ).bind(HOME_FIELD.pageKey, HOME_FIELD.fieldKey, version as number).first<ApprovalRow>();
        return row && row.content_hash === hash ? json(approved(row)) : json({ error: "No se pudo fijar la revisión." }, 409);
      }
      if (url.pathname === "/approval" && request.method === "GET") {
        const id = url.searchParams.get("id") ?? "";
        const match = /^inicio-hero_support-v([1-9]\d*)-([a-f0-9]{64})$/.exec(id);
        if (!match) return json({ error: "Identificador no válido." }, 400);
        const row = await env.DB.prepare(
          "SELECT page_key, field_key, source_version, public_content, content_hash, approved_at FROM editorial_approvals WHERE page_key = ? AND field_key = ? AND source_version = ? AND content_hash = ?",
        ).bind(HOME_FIELD.pageKey, HOME_FIELD.fieldKey, Number(match[1]), match[2]).first<ApprovalRow>();
        return row ? json(approved(row)) : json({ error: "Revisión aprobada no encontrada." }, 404);
      }
      if (url.pathname === "/import" && request.method === "POST") {
        const marker = await env.DB.prepare("SELECT import_key FROM local_imports WHERE import_key = ?")
          .bind("node-sqlite-v1").first<{ import_key: string }>();
        if (marker) return json({ imported: 0, skipped: true });
        const body = await request.json() as { rows?: unknown };
        if (!Array.isArray(body?.rows) || body.rows.length > 7) return json({ error: "Importación inválida." }, 400);
        const rows: ImportRow[] = [];
        for (const candidate of body.rows) {
          if (typeof candidate !== "object" || candidate === null) return json({ error: "Fila inválida." }, 400);
          const row = candidate as ImportRow;
          if (!getField(row.page_key, row.field_key) ||
            !validateDraftInput({ pageKey: row.page_key, fieldKey: row.field_key, content: row.draft_content, expectedVersion: 0 }).ok ||
            !Number.isSafeInteger(row.draft_version) || row.draft_version < 1 ||
            typeof row.updated_at !== "string" || !Number.isFinite(Date.parse(row.updated_at))) {
            return json({ error: "Fila inválida." }, 400);
          }
          rows.push(row);
        }
        let imported = 0;
        for (const row of rows) {
          const result = await env.DB.prepare(
            "INSERT OR IGNORE INTO editorial_texts (page_key, field_key, draft_content, draft_version, updated_at) VALUES (?, ?, ?, ?, ?)",
          ).bind(row.page_key, row.field_key, row.draft_content, row.draft_version, row.updated_at).run();
          imported += result.meta.changes;
        }
        await env.DB.prepare("INSERT INTO local_imports (import_key, completed_at) VALUES (?, ?)")
          .bind("node-sqlite-v1", new Date().toISOString()).run();
        return json({ imported, skipped: false });
      }
      return json({ error: "Ruta no disponible." }, 404);
    } catch (error) {
      if (error instanceof SyntaxError) return json({ error: "JSON inválido." }, 400);
      return json({ error: "Falló la operación editorial local." }, 500);
    }
  },
};
