import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { writeFileSync } from "node:fs";

// Use a genuine token returned by Payload's login operation in an isolated test DB.
export function verifyNativePanel({
  root,
  folder,
  origin,
  token,
  pageId,
  articleId,
}) {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error("Ejecuta la prueba mediante npm run cms:test.");
  const cli = (args) =>
    spawnSync(
      process.execPath,
      [
        npm,
        "exec",
        "--yes",
        "--package",
        "@playwright/cli",
        "--",
        "playwright-cli",
        "-s=poqata-payload-test",
        ...(args[0] === "open"
          ? ["--config", join(root, "agente/playwright.config.json")]
          : []),
        ...args,
      ],
      { cwd: root, encoding: "utf8", windowsHide: true, timeout: 120000 },
    );
  const opened = cli(["open", origin + "/admin"]);
  if (opened.status !== 0) throw new Error(opened.stdout + opened.stderr);
  const script = join(folder, "native-panel.js");
  writeFileSync(
    script,
    `async (page) => {
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.context().addCookies([{name:'payload-token',value:${JSON.stringify(token)},url:${JSON.stringify(origin)},httpOnly:true,sameSite:'Lax'}]);
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(${JSON.stringify(origin + "/admin/collections/pages/" + pageId)});
    await page.getByRole('textbox',{name:'Texto editable',exact:false}).waitFor();
    const saved=page.waitForResponse(response=>response.url().includes('/api/pages/') && response.request().method()==='PATCH' && response.ok(),{timeout:60000});
    await page.getByRole('textbox',{name:'Texto editable',exact:false}).fill('BORRADOR_PRIVADO_PAYLOAD desde el panel nativo');
    await saved;
    await page.screenshot({path:'agente/output/playwright/payload-native-pages.png',fullPage:true});
    await page.goto(${JSON.stringify(origin + "/admin/collections/articles/" + articleId)});
    await page.getByRole('textbox',{name:'Título',exact:false}).first().waitFor();
    await page.locator('[contenteditable="true"]').first().waitFor({timeout:60000});
    const richTextEditors=await page.locator('[contenteditable="true"]').count();
    if(!richTextEditors)throw new Error('No se ha montado el editor enriquecido nativo.');
    await page.screenshot({path:'agente/output/playwright/payload-native-article.png',fullPage:true});
    if(errors.length)throw new Error(errors.join('\\n'));
    return {nativePanel:true,nativeAutosave:true,richTextEditor:true,consoleErrors:errors};
  }`,
  );
  try {
    const result = cli(["--raw", "run-code", "--filename", resolve(script)]);
    if (result.status !== 0) throw new Error(result.stdout + result.stderr);
    return JSON.parse(result.stdout.trim());
  } finally {
    cli(["close"]);
  }
}
