import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The CMS script and isolated tests bind this app to loopback only.
  turbopack: { root: fileURLToPath(new URL("..", import.meta.url)) },
  distDir: process.env.CMS_LOCAL_TEST === "1" ? ".next-test" : ".next",
  devIndicators: false,
};

if (process.env.NODE_ENV !== "development" || process.env.CMS_LOCAL_ONLY !== "1") {
  throw new Error("El CMS del incremento 01 solo puede ejecutarse en desarrollo local.");
}

export default nextConfig;
