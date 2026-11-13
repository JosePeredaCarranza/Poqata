// Native Payload shell, adapted from its official Cloudflare template.
import config from "@payload-config";
import "@payloadcms/next/css";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import type { ServerFunctionClient } from "payload";
import type { ReactNode } from "react";
import { importMap } from "./admin/importMap";
import { assertLocalPanel } from "../../local-request";
const serverFunction: ServerFunctionClient = async (args) => {
  "use server";
  await assertLocalPanel("POST");
  return handleServerFunctions({ ...args, config, importMap });
};
export default async function Layout({ children }: { children: ReactNode }) {
  await assertLocalPanel();
  return (
    <RootLayout
      config={config}
      importMap={importMap}
      serverFunction={serverFunction}
    >
      {children}
    </RootLayout>
  );
}
