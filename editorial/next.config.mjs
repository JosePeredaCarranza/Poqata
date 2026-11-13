import { withPayload } from "@payloadcms/next/withPayload";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import path from "node:path";

initOpenNextCloudflareForDev({
  remoteBindings: false,
  persist: {
    path: path.resolve(
      process.env.POQATA_PAYLOAD_STATE_DIR || ".data/cloudflare",
      "v3",
    ),
  },
});

export default withPayload(
  {
    agentRules: false,
    outputFileTracingRoot: path.resolve("."),
    outputFileTracingExcludes: {
      "**/*": ["./.data/**/*", "./.dev.vars*", "./.wrangler/**/*"],
    },
    distDir: process.env.POQATA_PAYLOAD_TEST === "1" ? ".next-test" : ".next",
    serverExternalPackages: ["jose", "pg-cloudflare"],
    devIndicators: false,
    webpack(config) {
      config.resolve.extensionAlias = {
        ".cjs": [".cts", ".cjs"],
        ".js": [".ts", ".tsx", ".js", ".jsx"],
        ".mjs": [".mts", ".mjs"],
      };
      return config;
    },
  },
  { devBundleServerPackages: false },
);
