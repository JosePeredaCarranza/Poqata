import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // This separate app is only started by cms/scripts/start.mjs on loopback.
  turbopack: { root: fileURLToPath(new URL("..", import.meta.url)) },
  devIndicators: false,
};

if (process.env.NODE_ENV !== "development" || process.env.CMS_LOCAL_ONLY !== "1") {
  throw new Error("El CMS del incremento 01 solo puede ejecutarse en desarrollo local.");
}

export default nextConfig;
