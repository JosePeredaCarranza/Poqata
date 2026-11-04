import { requestLocalD1 } from "./local-d1-request.mjs";

const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== "--version" || !/^[1-9]\d*$/.test(args[1])) {
  console.error("Uso: npm run cms:approve:local -- --version N");
  process.exitCode = 2;
} else {
  try {
    const expectedVersion = Number(args[1]);
    if (!Number.isSafeInteger(expectedVersion)) throw new Error("Versión no válida.");
    const response = await requestLocalD1("/approval", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expectedVersion }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(`${response.status}: ${result.error} (versión actual: ${result.currentVersion ?? "?"})`);
    console.log(JSON.stringify({ approvalId: result.approvalId, sourceVersion: result.sourceVersion, contentHash: result.contentHash }, null, 2));
    console.log("Revisión fijada en D1 local. Aún no existe una compilación nueva.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
