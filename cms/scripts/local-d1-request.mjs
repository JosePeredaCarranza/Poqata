export function localD1Address() {
  const port = process.env.CMS_D1_PORT ?? "3199";
  const cmsPort = process.env.CMS_LOCAL_PORT ?? "3100";
  for (const value of [port, cmsPort]) {
    if (!/^\d{2,5}$/.test(value) || Number(value) > 65535) throw new Error("Puerto local inválido.");
  }
  return { base: `http://127.0.0.1:${port}`, origin: `http://127.0.0.1:${cmsPort}` };
}

export async function requestLocalD1(path, init = {}) {
  const { base, origin } = localD1Address();
  return fetch(new URL(path, base), {
    ...init,
    headers: { Origin: origin, "X-Poqata-Local-CMS": "1", ...init.headers },
    signal: AbortSignal.timeout(5000),
  });
}
