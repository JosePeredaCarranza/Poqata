import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { sqliteD1Adapter } from "@payloadcms/db-d1-sqlite";
import {
  lexicalEditor,
  HeadingFeature,
  LinkFeature,
} from "@payloadcms/richtext-lexical";
import { r2Storage } from "@payloadcms/storage-r2";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { es } from "@payloadcms/translations/languages/es";
import { Articles, LegalInfo, Media, Pages, Projects, Users } from "./collections";
import destinations from "../../content/editorial-destinations.json";

const directory = path.dirname(fileURLToPath(import.meta.url));
const isCLI = process.argv.some((value) =>
  /(?:^|[\\/])payload[\\/]bin\.js$/.test(value),
);
const cloudflare = isCLI
  ? await (
      await import(
        /* webpackIgnore: true */ `${"__wrangler".replaceAll("_", "")}`
      )
    ).getPlatformProxy({
      configPath: path.resolve(directory, "../wrangler.jsonc"),
      remoteBindings: false,
      persist: {
        path: path.resolve(
          process.env.POQATA_PAYLOAD_STATE_DIR ||
            path.resolve(directory, "../.data/cloudflare"),
          "v3",
        ),
      },
    })
  : await getCloudflareContext({ async: true });
const secret = process.env.PAYLOAD_SECRET || cloudflare.env.PAYLOAD_SECRET;
if (!secret || secret.length < 32)
  throw new Error("Falta PAYLOAD_SECRET local. Inicia con npm run cms:dev.");

export default buildConfig({
  secret,
  serverURL:
    process.env.PAYLOAD_SERVER_URL ||
    cloudflare.env.PAYLOAD_SERVER_URL ||
    "http://127.0.0.1:3200",
  csrf: [
    "http://127.0.0.1:3200",
    "http://127.0.0.1:3201",
    "http://127.0.0.1:3220",
  ],
  cors: [],
  i18n: { fallbackLanguage: "es", supportedLanguages: { es } },
  admin: {
    user: "users",
    meta: { titleSuffix: "— Poqata Editorial" },
    importMap: { baseDir: directory },
  },
  collections: [Users, Pages, Articles, Projects, Media],
  globals: [LegalInfo],
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter(
        (feature) =>
          ![
            "upload",
            "relationship",
            "checklist",
            "align",
            "indent",
            "heading",
            "link",
          ].includes(feature.key),
      ),
      HeadingFeature({ enabledHeadingSizes: ["h2", "h3"] }),
      LinkFeature({ enabledCollections: [] }),
    ],
  }),
  db: sqliteD1Adapter({
    binding: cloudflare.env.D1,
    push: process.env.NODE_ENV !== "production",
    migrationDir: path.resolve(directory, "migrations"),
  }),
  plugins: [
    r2Storage({ bucket: cloudflare.env.R2, collections: { media: true } }),
  ],
  typescript: { outputFile: path.resolve(directory, "payload-types.ts") },
  graphQL: { disable: true },
  upload: { limits: { fileSize: 8 * 1024 * 1024 } },
  onInit: async (payload) => {
    for (const destination of destinations) {
      const found = await payload.count({
        collection: "pages",
        where: { key: { equals: destination.key } },
        overrideAccess: true,
      });
      if (!found.totalDocs)
        await payload.create({
          collection: "pages",
          overrideAccess: true,
          data: {
            ...destination,
            content: destination.initialContent,
            _status: "published",
          },
        });
    }
  },
});
