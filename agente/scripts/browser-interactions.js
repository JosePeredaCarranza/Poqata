async (page) => {
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const posts = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await page
    .getByRole("button", { name: "Enviar consulta", exact: true })
    .click();
  assert(
    (await page
      .getByLabel("Nombre *", { exact: true })
      .getAttribute("aria-invalid")) === "true",
    "Nombre obligatorio",
  );
  assert(
    await page
      .getByLabel("Nombre *", { exact: true })
      .evaluate((el) => el === document.activeElement),
    "Foco en el primer error",
  );
  await page
    .getByLabel("Nombre *", { exact: true })
    .fill("Consulta de verificación");
  await page
    .getByLabel("Cuéntanos tu necesidad *", { exact: true })
    .fill("Necesito organizar la información de mi negocio.");
  await page
    .getByLabel("Correo electrónico (opcional)", { exact: true })
    .fill("correo-invalido");
  await page
    .getByRole("button", { name: "Enviar consulta", exact: true })
    .click();
  assert(
    (await page
      .getByLabel("Correo electrónico (opcional)", { exact: true })
      .getAttribute("aria-invalid")) === "true",
    "Correo inválido",
  );
  await page
    .getByLabel("Correo electrónico (opcional)", { exact: true })
    .fill("");
  await page.getByLabel("Teléfono (opcional)", { exact: true }).fill("------");
  await page.getByRole("button", { name: "Enviar consulta", exact: true }).click();
  assert(await page.getByLabel("Teléfono (opcional)", { exact: true }).getAttribute("aria-invalid") === "true", "El teléfono debe contener dígitos");
  await page
    .getByLabel("Teléfono (opcional)", { exact: true })
    .fill("+51 999 123 456");
  await page
    .getByLabel("Servicio de interés (opcional)", { exact: true })
    .selectOption("desarrollo-web");
  await page
    .getByRole("button", { name: "Enviar consulta", exact: true })
    .click();
  assert(
    (await page
      .getByRole("alert")
      .filter({ hasText: "No pudimos enviar tu consulta" })
      .count()) === 1,
    "Aviso de envío pendiente",
  );
  assert(
    (await page
      .getByLabel("Cuéntanos tu necesidad *", { exact: true })
      .inputValue()) === "Necesito organizar la información de mi negocio.",
    "Texto conservado",
  );
  assert(posts.length === 0, "No hay envío real configurado");
  assert(
    await page
      .getByRole("button", { name: "WhatsApp no disponible" })
      .isDisabled(),
    "WhatsApp sin número",
  );
  const noScript = await page
    .context()
    .browser()
    .newContext({ javaScriptEnabled: false });
  const noScriptPage = await noScript.newPage();
  await noScriptPage.goto("http://127.0.0.1:3180/contacto/");
  assert(
    await noScriptPage
      .getByRole("button", { name: "Enviar consulta", exact: true })
      .isDisabled(),
    "Sin JavaScript no debe enviarse un GET con datos",
  );
  await noScript.close();
  await page.screenshot({
    path: "agente/output/playwright/contacto-validacion-390.png",
    fullPage: true,
  });
  return {
    requiredFields: true,
    emailValidation: true,
    phoneOnlyAccepted: true,
    firstErrorFocused: true,
    formTextPreserved: true,
    falseSuccess: false,
    networkPosts: posts,
    whatsappPending: true,
    noScriptSubmissionDisabled: true,
  };
}
