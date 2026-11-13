import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { randomBytes, createHash } from "node:crypto";
import { backup, DatabaseSync } from "node:sqlite";
import { getPlatformProxy } from "wrangler";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { resolve, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  captureSnapshot,
  normalizeRichText,
} from "../../scripts/payload-snapshot.mjs";
import { preparePublicRoutes } from "../../scripts/prepare-public-routes.mjs";
import { startStaticServer } from "../../scripts/static-server.mjs";
import { verifyNativePanel } from "../../agente/scripts/payload-browser.mjs";

const editorial = fileURLToPath(new URL("../", import.meta.url)),
  root = resolve(editorial, "..");
const origin = "http://127.0.0.1:3220",
  hash = (value) => createHash("sha256").update(value).digest("hex");
const doc = (text) => ({
  root: {
    type: "root",
    version: 1,
    format: "",
    indent: 0,
    direction: null,
    children: [
      {
        type: "paragraph",
        version: 1,
        format: "",
        indent: 0,
        direction: null,
        children: [
          {
            type: "text",
            version: 1,
            text,
            format: 1,
            mode: "normal",
            style: "",
            detail: 0,
          },
        ],
      },
    ],
  },
});
async function request(path, options = {}, token) {
  try {
    return await fetch(origin + path, {
      ...options,
      headers: {
        Origin: origin,
        Connection: "close",
        ...(token ? { Authorization: `JWT ${token}` } : {}),
        ...options.headers,
      },
      signal: AbortSignal.timeout(90000),
    });
  } catch (error) {
    throw new Error(`${options.method || "GET"} ${path}: ${error.message}`, {
      cause: error,
    });
  }
}
async function json(path, method, data, token) {
  const response = await request(
    path,
    {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
    token,
  );
  return { response, data: await response.json() };
}
async function start(env) {
  const child = spawn(process.execPath, ["scripts/local.mjs"], {
    cwd: editorial,
    env,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  let output = "";
  child.stdout.on("data", (data) => {
    output += data;
  });
  child.stderr.on("data", (data) => {
    output += data;
  });
  child.testOutput = () => output;
  for (let i = 0; i < 180; i++) {
    if (child.exitCode !== null)
      throw new Error("Payload no inició: " + output);
    try {
      const response = await request("/api/pages?depth=0&limit=10");
      if (response.ok) return child;
    } catch {}
    await new Promise((done) => setTimeout(done, 300));
  }
  await stop(child);
  throw new Error("Payload no respondió: " + output);
}
async function stop(child) {
  if (!child || child.exitCode !== null) return;
  const exit = new Promise((done) => child.once("exit", done));
  if (process.platform === "win32")
    spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      windowsHide: true,
    });
  else child.kill();
  await Promise.race([exit, new Promise((done) => setTimeout(done, 5000))]);
}
const build = (id, output, extra = {}) =>
  spawnSync(
    process.execPath,
    [
      join(root, "scripts/build-public-local.mjs"),
      "--snapshot",
      id,
      "--output",
      relative(root, output),
    ],
    {
      cwd: root,
      env: {
        ...process.env,
        POQATA_PUBLICATION_TEST: "1",
        NEXT_TELEMETRY_DISABLED: "1",
        ...extra,
      },
      encoding: "utf8",
      timeout: 180000,
      windowsHide: true,
    },
  );
function artifactText(folder) {
  return readdirSync(folder, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? artifactText(join(folder, entry.name))
        : /\.(html|js|txt|json|xml)$/.test(entry.name)
          ? [readFileSync(join(folder, entry.name), "utf8")]
          : [],
    )
    .join("\n");
}
function artifactBytes(folder) {
  return readdirSync(folder, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? artifactBytes(join(folder, entry.name))
        : [
            {
              path: join(folder, entry.name),
              sha256: hash(readFileSync(join(folder, entry.name))),
            },
          ],
    )
    .sort((a, b) => a.path.localeCompare(b.path));
}

test(
  "Payload nativo usa D1/R2 local y entrega únicamente contenido aprobado al sitio estático",
  { timeout: 600000 },
  async () => {
    const dataRoot = join(editorial, ".data");
    mkdirSync(dataRoot, { recursive: true });
    const folder = mkdtempSync(join(dataRoot, "integration-")),
      output = join(folder, "out"),
      repeat = join(folder, "repeat");
    const env = {
      ...process.env,
      PAYLOAD_PORT: "3220",
      POQATA_PAYLOAD_TEST: "1",
      POQATA_PAYLOAD_STATE_DIR: join(folder, "cloudflare"),
      PAYLOAD_SECRET: randomBytes(48).toString("hex"),
      WRANGLER_SEND_METRICS: "false",
      NEXT_TELEMETRY_DISABLED: "1",
    };
    const password = randomBytes(24).toString("base64url"),
      email = "local-admin@example.test";
    let child, evidence;
    try {
      const migration = spawnSync(
        process.execPath,
        [join(editorial, "node_modules/payload/bin.js"), "migrate"],
        {
          cwd: editorial,
          env,
          encoding: "utf8",
          timeout: 120000,
          windowsHide: true,
        },
      );
      assert.equal(migration.status, 0, migration.stdout + migration.stderr);
      child = await start(env);
      const pages = await (await request("/api/pages?limit=10&depth=0")).json();
      assert.equal(pages.totalDocs, 7);
      const home = pages.docs.find((page) => page.key === "inicio"),
        service = pages.docs.find((page) => page.key === "servicios");
      const register = await json("/api/users/first-register", "POST", {
        name: "Administrador de prueba",
        email,
        password,
      });
      assert.ok(register.response.ok, JSON.stringify(register.data));
      // Reproduce the initial unversioned -> v3 transition using genuine Payload credentials.
      const currentD1 = join(
        env.POQATA_PAYLOAD_STATE_DIR,
        "v3/d1/miniflare-D1DatabaseObject",
      );
      const databaseName = readdirSync(currentD1).find(
        (name) => name.endsWith(".sqlite") && name !== "metadata.sqlite",
      );
      assert.ok(databaseName);
      const oldD1 = join(
        env.POQATA_PAYLOAD_STATE_DIR,
        "d1/miniflare-D1DatabaseObject",
      );
      mkdirSync(oldD1, { recursive: true });
      const previousDatabase = join(oldD1, databaseName);
      const original = new DatabaseSync(join(currentD1, databaseName), {
        readOnly: true,
      });
      try {
        await backup(original, previousDatabase);
      } catch (error) {
        throw new Error(
          "No se pudo preparar el respaldo de la cuenta de prueba.",
          { cause: error },
        );
      } finally {
        original.close();
      }
      const fixture = new DatabaseSync(previousDatabase);
      try {
        fixture.exec("PRAGMA journal_mode=DELETE");
      } finally {
        fixture.close();
      }
      await stop(child);
      const previousHash = hash(readFileSync(previousDatabase));
      const proxy = await getPlatformProxy({
        configPath: join(editorial, "wrangler.jsonc"),
        remoteBindings: false,
        persist: { path: join(env.POQATA_PAYLOAD_STATE_DIR, "v3") },
      });
      try {
        await proxy.env.D1.prepare("DELETE FROM users").run();
        await proxy.env.D1.prepare("UPDATE pages SET content = ? WHERE key = ?")
          .bind(
            "Contenido actual conservado al recuperar el usuario.",
            "contacto",
          )
          .run();
      } finally {
        await proxy.dispose();
      }
      child = await start(env);
      assert.equal(
        (await (await request("/api/users/init")).json()).initialized,
        true,
      );
      assert.equal(hash(readFileSync(previousDatabase)), previousHash);
      const currentPages = await (
        await request("/api/pages?limit=10&depth=0")
      ).json();
      assert.equal(
        currentPages.docs.find((page) => page.key === "contacto").content,
        "Contenido actual conservado al recuperar el usuario.",
      );
      const login = await json("/api/users/login", "POST", { email, password });
      assert.ok(login.response.ok, JSON.stringify(login.data));
      const admin = login.data.token;
      assert.ok(admin);
      assert.equal(login.data.user.role, "admin");
      assert.equal(
        (
          await json("/api/users/login", "POST", {
            email,
            password: "incorrecta",
          })
        ).response.status,
        401,
      );
      assert.equal(
        (
          await json(`/api/pages/${home.id}`, "PATCH", {
            content: "sin permiso",
          })
        ).response.status,
        403,
      );
      const invalid = await json(
        `/api/pages/${home.id}`,
        "PATCH",
        { content: "", _status: "published" },
        admin,
      );
      assert.equal(invalid.response.status, 400);
      const pubA = "Texto aprobado desde Payload A <script>alert(1)</script>";
      const save = await json(
        `/api/pages/${home.id}`,
        "PATCH",
        {
          content: pubA,
          key: "contacto",
          route: "/intruso/",
          _status: "published",
        },
        admin,
      );
      assert.ok(save.response.ok, JSON.stringify(save.data));
      assert.equal(save.data.doc.key, "inicio");
      assert.equal(save.data.doc.route, "/");
      const serviceText = "Introducción comercial aprobada desde Payload.";
      assert.ok(
        (
          await json(
            `/api/pages/${service.id}`,
            "PATCH",
            { content: serviceText, _status: "published" },
            admin,
          )
        ).response.ok,
      );
      const otherPages = pages.docs.filter(
        (page) => !["inicio", "servicios"].includes(page.key),
      );
      for (const page of otherPages)
        assert.ok(
          (
            await json(
              `/api/pages/${page.id}`,
              "PATCH",
              {
                content: `Texto aprobado para ${page.key}.`,
                _status: "published",
              },
              admin,
            )
          ).response.ok,
        );
      const editorUser = await json(
        "/api/users",
        "POST",
        {
          name: "Editor de prueba",
          email: "local-editor@example.test",
          password,
          role: "editor",
        },
        admin,
      );
      assert.ok(editorUser.response.ok, JSON.stringify(editorUser.data));
      const editorLogin = await json("/api/users/login", "POST", {
        email: "local-editor@example.test",
        password,
      });
      const editor = editorLogin.data.token;
      assert.equal(
        (
          await json(
            `/api/pages/${home.id}`,
            "PATCH",
            { content: "No aprobado", _status: "published" },
            editor,
          )
        ).response.status,
        403,
      );
      await json(
        `/api/users/${editorLogin.data.user.id}`,
        "PATCH",
        { role: "admin" },
        editor,
      );
      assert.equal(
        (await (await request("/api/users/me", {}, editor)).json()).user.role,
        "editor",
      );
      const privateDraft = "BORRADOR_PRIVADO_PAYLOAD posterior";
      const draft = await json(
        `/api/pages/${home.id}?draft=true`,
        "PATCH",
        { content: privateDraft, _status: "draft" },
        editor,
      );
      assert.ok(draft.response.ok, JSON.stringify(draft.data));
      const privateRead = await (
        await request(`/api/pages/${home.id}?draft=true`, {}, admin)
      ).json();
      assert.equal(privateRead.content, privateDraft);
      assert.equal(
        (await (await request(`/api/pages/${home.id}?draft=true`)).json())
          .content,
        pubA,
      );
      const versions = await (
        await request(
          `/api/pages/versions?where[parent][equals]=${home.id}`,
          {},
          admin,
        )
      ).json();
      assert.ok(versions.totalDocs >= 3);
      await stop(child);
      child = await start(env);
      assert.equal(
        (
          await (
            await request(`/api/pages/${home.id}?draft=true`, {}, admin)
          ).json()
        ).content,
        privateDraft,
      );
      const snapshotA = await captureSnapshot(origin);
      const first = build(snapshotA.revisionId, output);
      assert.equal(first.status, 0, first.stdout + first.stderr);
      assert.ok(
        readFileSync(join(output, "index.html"), "utf8").includes(
          "Texto aprobado desde Payload A",
        ),
      );
      assert.ok(
        readFileSync(join(output, "servicios/index.html"), "utf8").includes(
          serviceText,
        ),
      );
      const firstEvidence = JSON.parse(
        readFileSync(output + ".verification.json", "utf8"),
      );
      for (const page of otherPages)
        assert.ok(
          readFileSync(join(output, page.route, "index.html"), "utf8").includes(
            `Texto aprobado para ${page.key}.`,
          ),
          page.key,
        );
      const firstBytes = artifactBytes(output);

      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=",
        "base64",
      );
      const form = new FormData();
      form.append(
        "_payload",
        JSON.stringify({
          title: "TEST_ONLY_IMAGE",
          alt: "Imagen sintética de prueba local",
          rights: "Fixture desechable de pruebas",
          approved: false,
        }),
      );
      form.append(
        "file",
        new Blob([png], { type: "image/png" }),
        "test-only.png",
      );
      const upload = await request(
        "/api/media",
        { method: "POST", body: form },
        admin,
      );
      assert.ok(upload.ok, await upload.clone().text());
      const image = (await upload.json()).doc;
      assert.equal((await request(`/api/media/${image.id}`)).status, 404);
      assert.ok(
        [403, 404].includes(
          (await request(new URL(image.url, origin).pathname)).status,
        ),
      );
      assert.ok(
        (
          await json(
            `/api/media/${image.id}`,
            "PATCH",
            { approved: true },
            admin,
          )
        ).response.ok,
      );
      const approvedImage = await (
        await request(`/api/media/${image.id}`)
      ).json();
      assert.equal(
        hash(
          Buffer.from(
            await (
              await request(new URL(approvedImage.url, origin).pathname)
            ).arrayBuffer(),
          ),
        ),
        hash(png),
      );
      const project = await json(
        "/api/projects",
        "POST",
        {
          title: "TEST_ONLY_PROJECT",
          slug: "proyecto-prueba-local",
          summary: "Fixture exclusivo de integración.",
          nature: "Demostración",
          image: image.id,
          context: "Prueba técnica local.",
          developed: doc("Función comprobada en una prueba."),
          evidence: "Sin resultados comerciales atribuidos.",
          approvedForPublication: true,
          _status: "published",
        },
        admin,
      );
      assert.ok(project.response.ok, JSON.stringify(project.data));
      const article = await json(
        "/api/articles",
        "POST",
        {
          title: "TEST_ONLY_ARTICLE",
          slug: "articulo-prueba-local",
          summary: "Pregunta de prueba.",
          topic: "Verificación",
          authorName: "Autor de prueba",
          publishedAt: "2026-11-12T00:00:00.000Z",
          body: doc("Contenido enriquecido <script>alert(1)</script>"),
          sources: [],
          approvedForPublication: true,
          _status: "published",
        },
        admin,
      );
      assert.ok(article.response.ok, JSON.stringify(article.data));
      await json(
        "/api/articles?draft=true",
        "POST",
        {
          title: "BORRADOR_PRIVADO_PAYLOAD",
          slug: "privado",
          summary: "No publicar",
          topic: "Privado",
          authorName: "Privado",
          publishedAt: "2026-11-12T00:00:00.000Z",
          body: doc(privateDraft),
          _status: "draft",
        },
        editor,
      );
      await stop(child);
      child = await start(env);
      assert.equal(
        (await request(new URL(approvedImage.url, origin).pathname)).status,
        200,
      );
      const snapshotB = await captureSnapshot(origin);
      assert.equal(snapshotB.articles, 1);
      assert.equal(snapshotB.projects, 1);
      assert.equal(snapshotB.media, 1);
      const failed = build(snapshotB.revisionId, output, {
        POQATA_FAIL_BUILD: "1",
      });
      assert.notEqual(failed.status, 0);
      assert.equal(
        JSON.parse(readFileSync(output + ".verification.json", "utf8"))
          .artifactHash,
        firstEvidence.artifactHash,
      );
      assert.deepEqual(artifactBytes(output), firstBytes);
      const second = build(snapshotB.revisionId, output);
      assert.equal(second.status, 0, second.stdout + second.stderr);
      const repeated = build(snapshotB.revisionId, repeat);
      assert.equal(repeated.status, 0, repeated.stdout + repeated.stderr);
      const secondEvidence = JSON.parse(
          readFileSync(output + ".verification.json", "utf8"),
        ),
        repeatEvidence = JSON.parse(
          readFileSync(repeat + ".verification.json", "utf8"),
        );
      assert.equal(secondEvidence.artifactHash, repeatEvidence.artifactHash);
      const publicText = artifactText(output);
      assert.ok(!publicText.includes(privateDraft));
      assert.ok(!publicText.includes(email));
      assert.ok(!publicText.includes(password));
      assert.ok(!publicText.includes("127.0.0.1:3220"));
      assert.match(
        readFileSync(
          join(output, "articulos/articulo-prueba-local/index.html"),
          "utf8",
        ),
        /&lt;script&gt;/,
      );
      assert.ok(!publicText.includes(env.PAYLOAD_SECRET));
      mkdirSync(join(root, "agente/output/payload"), { recursive: true });
      const ui = verifyNativePanel({
        root,
        folder,
        origin,
        token: admin,
        pageId: home.id,
        articleId: article.data.doc.id,
      });
      await stop(child);
      child = null;
      let workerEvidence = { verified: false };
      if (process.env.POQATA_TEST_WORKER === "1") {
        const workerOrigin = "http://127.0.0.1:3201";
        const workerRequest = (path, options = {}, token) =>
          fetch(workerOrigin + path, {
            ...options,
            headers: {
              Origin: workerOrigin,
              Connection: "close",
              ...(token ? { Authorization: `JWT ${token}` } : {}),
              ...options.headers,
            },
            signal: AbortSignal.timeout(90000),
          });
        const workerJSON = async (path, method, data, token) => {
          const response = await workerRequest(
            path,
            {
              method,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            },
            token,
          );
          assert.ok(response.ok, await response.clone().text());
          return response.json();
        };
        const startWorker = async () => {
          child = spawn(process.execPath, ["scripts/worker-preview.mjs"], {
            cwd: editorial,
            env,
            stdio: ["ignore", "pipe", "pipe"],
            windowsHide: true,
          });
          let logs = "";
          child.stdout.on("data", (value) => {
            logs += value;
          });
          child.stderr.on("data", (value) => {
            logs += value;
          });
          child.testOutput = () => logs;
          for (let i = 0; i < 150; i++) {
            if (child.exitCode !== null) throw new Error(logs);
            try {
              const result = await workerRequest("/api/pages?limit=10");
              if (result.ok) {
                assert.equal((await result.json()).totalDocs, 7);
                return;
              }
            } catch {}
            await new Promise((done) => setTimeout(done, 500));
          }
          throw new Error("Worker local no respondió: " + logs);
        };
        await startWorker();
        const workerLogin = await workerJSON("/api/users/login", "POST", {
            email,
            password,
          }),
          workerToken = workerLogin.token;
        assert.ok(workerToken);
        const workerDraft = "BORRADOR_PRIVADO_PAYLOAD guardado en workerd";
        await workerJSON(
          `/api/pages/${home.id}?draft=true`,
          "PATCH",
          { content: workerDraft, _status: "draft" },
          workerToken,
        );
        assert.equal(
          (await (await workerRequest(`/api/pages/${home.id}`)).json()).content,
          pubA,
        );
        const workerForm = new FormData();
        workerForm.append(
          "_payload",
          JSON.stringify({
            title: "TEST_ONLY_WORKER",
            alt: "Fixture workerd",
            rights: "Prueba desechable",
            approved: true,
          }),
        );
        workerForm.append(
          "file",
          new Blob([png], { type: "image/png" }),
          "worker-only.png",
        );
        const uploaded = await workerRequest(
          "/api/media",
          { method: "POST", body: workerForm },
          workerToken,
        );
        assert.ok(uploaded.ok, await uploaded.clone().text());
        const workerImage = (await uploaded.json()).doc;
        await stop(child);
        await startWorker();
        assert.equal(
          (
            await (
              await workerRequest(
                `/api/pages/${home.id}?draft=true`,
                {},
                workerToken,
              )
            ).json()
          ).content,
          workerDraft,
        );
        assert.equal(
          hash(
            Buffer.from(
              await (
                await workerRequest(
                  new URL(workerImage.url, workerOrigin).pathname,
                )
              ).arrayBuffer(),
            ),
          ),
          hash(png),
        );
        assert.equal(
          (await captureSnapshot(workerOrigin)).contentHash,
          snapshotB.contentHash,
        );
        const workerUI = verifyNativePanel({
          root,
          folder,
          origin: workerOrigin,
          token: workerToken,
          pageId: home.id,
          articleId: article.data.doc.id,
        });
        workerEvidence = {
          verified: true,
          nativeAuth: true,
          d1DraftAndRestart: true,
          r2UploadAndRestart: true,
          sameApprovedSnapshot: true,
          ...workerUI,
        };
        await stop(child);
        child = null;
      }
      const server = await startStaticServer(output);
      try {
        assert.equal(
          (await fetch(server.origin + "/proyectos/proyecto-prueba-local/"))
            .status,
          200,
        );
        assert.equal(
          (await fetch(server.origin + "/articulos/articulo-prueba-local/"))
            .status,
          200,
        );
        const snapshot = JSON.parse(
          readFileSync(snapshotB.snapshotPath, "utf8"),
        );
        const asset = await fetch(server.origin + snapshot.media[0].src);
        assert.equal(asset.status, 200);
        assert.equal(hash(Buffer.from(await asset.arrayBuffer())), hash(png));
      } finally {
        await server.close();
      }
      evidence = {
        result: "compilación local verificada",
        versions: {
          payload: "3.93.0",
          nextEditorial: "16.4.5",
          node: process.versions.node,
          wrangler: "4.157.0",
        },
        ...ui,
        nativeAuth: true,
        editorCannotPublish: true,
        roleEscalationRejected: true,
        immutablePageKeys: true,
        draftsExcluded: true,
        d1PersistenceAfterRestart: true,
        r2UploadAndReadAfterRestart: true,
        privateMediaProtected: true,
        sevenDestinations: true,
        publishedProjectAndArticleRoutes: true,
        richTextEscaped: true,
        buildWithoutCMS: true,
        previousArtifactPreservedOnFailure: true,
        reproducibleArtifact: true,
        snapshot: snapshotB.revisionId,
        contentHash: snapshotB.contentHash,
        artifactHash: secondEvidence.artifactHash,
        localRoutes: secondEvidence.routes,
      };
      evidence.worker = workerEvidence;
      evidence.initialMigrationApplied = true;
      evidence.previousStateUserRecovered = true;
      evidence.originalPasswordWorksAfterRecovery = true;
      evidence.currentContentPreservedDuringRecovery = true;
    } catch (error) {
      console.error(child?.testOutput?.().slice(-12000));
      throw error;
    } finally {
      await stop(child);
      preparePublicRoutes(null);
      const resolved = realpathSync(folder),
        parent = realpathSync(dataRoot);
      if (!resolved.startsWith(parent + sep))
        throw new Error("Ruta de pruebas fuera del espacio local.");
      rmSync(resolved, {
        recursive: true,
        force: true,
        maxRetries: 20,
        retryDelay: 250,
      });
    }
    mkdirSync(join(root, "agente/output/payload"), { recursive: true });
    writeFileSync(
      join(root, "agente/output/payload/integration.json"),
      JSON.stringify(evidence, null, 2) + "\n",
    );
  },
);

test("el snapshot rechaza HTML libre y enlaces ejecutables", () => {
  assert.throws(() =>
    normalizeRichText({
      root: { type: "root", children: [{ type: "html", html: "<script/>" }] },
    }),
  );
  assert.throws(() =>
    normalizeRichText({
      root: {
        type: "root",
        children: [
          {
            type: "link",
            fields: { url: "javascript:alert(1)" },
            children: [],
          },
        ],
      },
    }),
  );
});
