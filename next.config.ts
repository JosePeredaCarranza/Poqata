import type { NextConfig } from "next";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

if (
  process.env.NODE_ENV === "production" &&
  !process.argv.includes("typegen") &&
  !process.env.POQATA_LOCAL_OUTPUT_DIR &&
  existsSync(
    resolve(process.cwd(), "editorial/.data/publication/active.json"),
  )
) {
  throw new Error(
    "La salida local aprobada se actualiza con npm run site:build:local.",
  );
}

const nextConfig: NextConfig = {
  agentRules: false,
  output: "export",
  distDir: process.env.POQATA_LOCAL_OUTPUT_DIR || undefined,
  trailingSlash: false,
  basePath: process.env.BASE_PATH || "",
  turbopack: { root: process.cwd() },
  ...(process.env.POQATA_PUBLIC_APPROVAL_ID
    ? {
        generateBuildId: async () =>
          createHash("sha256")
            .update(process.env.POQATA_PUBLIC_APPROVAL_ID!, "utf8")
            .digest("hex")
            .slice(0, 20),
      }
    : {}),
};

export default nextConfig;
