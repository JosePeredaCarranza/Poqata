import { headers } from "next/headers";

export function localRequest(headers: Headers, method = "GET") {
  const host = headers.get("host") || "";
  if (!/^(127\.0\.0\.1|localhost):(3200|3201|3220)$/.test(host)) return false;
  return (
    ["GET", "HEAD", "OPTIONS"].includes(method) ||
    headers.get("origin") === `http://${host}`
  );
}

export async function assertLocalPanel(method = "GET") {
  if (!localRequest(await headers(), method))
    throw new Error("El panel editorial solo está habilitado en localhost.");
}

type Handler = (
  request: Request,
  context: { params: Promise<{ slug?: string[] }> },
) => Promise<Response>;
export function localREST(handler: Handler): Handler {
  return async (request, context) => {
    if (!localRequest(request.headers, request.method))
      return new Response("Origen local requerido.", { status: 403 });
    const response = await handler(request, context);
    response.headers.set("Cache-Control", "no-store, private");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  };
}
