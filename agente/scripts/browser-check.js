async (page) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const routes = [
    "/",
    "/servicios/",
    "/servicios/desarrollo-web/",
    "/servicios/sistemas-empresariales-personalizados/",
    "/servicios/aplicaciones-moviles/",
    "/nosotros/",
    "/contacto/",
    "/proyectos/",
    "/articulos/",
    "/privacidad/",
    "/cookies/",
    "/libro-de-reclamaciones/",
  ];
  const results = [];
  for (const width of [1440, 834, 390, 320]) {
    await page.setViewportSize({ width, height: width === 834 ? 1112 : 900 });
    for (const route of routes) {
      await page.goto("http://127.0.0.1:3180" + route);
      await page.evaluate(() => document.fonts.ready);
      const result = await page.evaluate(() => ({
        title: document.title,
        overflow: document.documentElement.scrollWidth > innerWidth,
        outside: [...document.querySelectorAll("main *, header *, footer *")]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return (
              box.width > 0 && (box.left < -1 || box.right > innerWidth + 1)
            );
          })
          .map((el) => el.tagName + "." + el.className)
          .slice(0, 8),
        brokenImages: [...document.images]
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src),
        logo: [...document.images]
          .filter((img) => img.alt === "Poqata")
          .map((img) => ({
            width: img.getBoundingClientRect().width,
            height: img.getBoundingClientRect().height,
          })),
      }));
      const name =
        route === "/" ? "inicio" : route.split("/").filter(Boolean).join("-");
      await page.screenshot({
        path: `agente/output/playwright/${name}-${width}.png`,
        fullPage: true,
      });
      results.push({ width, route, ...result });
    }
  }
  return {
    results,
    errors,
    passed:
      !results.some(
        (item) =>
          item.overflow || item.outside.length || item.brokenImages.length,
      ) && errors.length === 0,
  };
}
