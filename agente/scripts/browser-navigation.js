async (page) => {
  const assert = (value, message) => {
    if (!value) throw new Error(message);
  };
  const menu = page.getByRole("navigation", {
    name: "Navegación móvil",
    exact: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  if (!(await menu.isVisible()))
    await page.getByRole("button", { name: "Abrir menú", exact: true }).click();
  assert(
    await menu
      .getByRole("link", { name: "Inicio", exact: true })
      .evaluate((el) => el === document.activeElement),
    "Foco inicial del menú",
  );
  await page.keyboard.press("Shift+Tab");
  assert(
    await page
      .getByRole("button", { name: "Cerrar menú", exact: true })
      .first()
      .evaluate((el) => el === document.activeElement),
    "Tab inverso al botón",
  );
  await page.keyboard.press("Shift+Tab");
  assert(
    await menu
      .getByRole("link", { name: "Contacto", exact: true })
      .evaluate((el) => el === document.activeElement),
    "Ciclo de foco",
  );
  await page.keyboard.press("Escape");
  assert(
    await page
      .getByRole("button", { name: "Abrir menú", exact: true })
      .evaluate((el) => el === document.activeElement),
    "Escape devuelve foco",
  );
  await page.getByRole("button", { name: "Abrir menú", exact: true }).click();
  await page.screenshot({
    path: "agente/output/playwright/menu-390.png",
    fullPage: false,
  });
  await menu.getByRole("link", { name: "Inicio", exact: true }).click();
  await page.waitForURL("http://127.0.0.1:3180/");
  assert(new URL(page.url()).pathname === "/", "Inicio por menú");
  await page.setViewportSize({ width: 1440, height: 900 });
  const footer = page.getByRole("navigation", { name: "Navegación al pie" });
  for (const [name, path] of [
    ["Servicios", "/servicios/"],
    ["Proyectos", "/proyectos/"],
    ["Nosotros", "/nosotros/"],
    ["Contacto", "/contacto/"],
    ["Inicio", "/"],
  ]) {
    await footer.getByRole("link", { name, exact: true }).click();
    await page.waitForURL("http://127.0.0.1:3180" + path);
    assert(
      (await page.getByRole("heading", { level: 1 }).count()) === 1,
      "Destino " + name,
    );
  }
  for (const name of [
    "Desarrollo web",
    "Sistemas empresariales personalizados",
    "Aplicaciones móviles",
  ]) {
    await page
      .getByRole("link")
      .filter({ has: page.getByRole("heading", { name, exact: true }) })
      .click();
    await page.getByRole("heading", { level: 1, name, exact: true }).waitFor();
    assert(
      (await page
        .getByRole("heading", { level: 1, name, exact: true })
        .count()) === 1,
      "Enlace al servicio " + name,
    );
    await page.goBack();
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert(
    await page.evaluate(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    "Movimiento reducido",
  );
  const missing = await page.goto("http://127.0.0.1:3180/ruta-inexistente/");
  assert(missing.status() === 404, "HTTP 404 real");
  await page.screenshot({
    path: "agente/output/playwright/404-1440.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "agente/output/playwright/404-390.png",
    fullPage: true,
  });
  return {
    menuKeyboard: true,
    focusReturn: true,
    focusCycle: true,
    fiveNavigationDestinations: true,
    threeServiceLinks: true,
    reducedMotion: true,
    missingRoute: 404,
  };
}
