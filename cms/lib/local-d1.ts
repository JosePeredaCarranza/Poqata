import type { Draft } from "./editorial";

export function usesLocalD1() {
  return process.env.CMS_DRAFT_BACKEND === "d1";
}

export async function localD1Request(path: string, init: RequestInit = {}): Promise<Response> {
  if (process.env.NODE_ENV !== "development" || process.env.CMS_LOCAL_ONLY !== "1") {
    throw new Error("D1 solo se conecta en desarrollo local.");
  }
  const configured = process.env.CMS_D1_URL;
  if (!configured) throw new Error("Falta la dirección de D1 local.");
  const base = new URL(configured);
  if (base.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(base.hostname) || !base.port || base.pathname !== "/") {
    throw new Error("La dirección de D1 debe apuntar a loopback.");
  }
  const cmsPort = process.env.CMS_LOCAL_PORT ?? "3100";
  return fetch(new URL(path, base), {
    ...init,
    cache: "no-store",
    headers: {
      "Origin": `http://127.0.0.1:${cmsPort}`,
      "X-Poqata-Local-CMS": "1",
      ...init.headers,
    },
    signal: AbortSignal.timeout(5000),
  });
}

export async function getLocalD1Draft(pageKey: string, fieldKey: string): Promise<Draft> {
  const path = `/draft?pageKey=${encodeURIComponent(pageKey)}&fieldKey=${encodeURIComponent(fieldKey)}`;
  const response = await localD1Request(path);
  if (!response.ok) throw new Error("No se pudo recuperar el borrador desde D1 local.");
  return await response.json() as Draft;
}
