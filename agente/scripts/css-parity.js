async (page) => {
  const start = new URL(page.url());
  const phase = start.searchParams.get("css-phase");
  if (!["before", "after"].includes(phase)) throw new Error("Indica css-phase=before o css-phase=after al abrir la sesión.");
  const routes = ["/", "/servicios/", "/servicios/desarrollo-web/", "/servicios/sistemas-empresariales-personalizados/", "/servicios/aplicaciones-moviles/", "/nosotros/", "/contacto/", "/proyectos/", "/articulos/", "/privacidad/", "/proyectos/proyecto-prueba-local/", "/articulos/articulo-prueba-local/", "/ruta-inexistente/"];
  const errors = [], results = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const width of [1440, 834, 390, 320]) {
    await page.setViewportSize({ width, height: width === 834 ? 1112 : 900 });
    for (const route of routes) {
      const response = await page.goto(start.origin + route);
      await page.evaluate(() => document.fonts.ready);
      if (route === "/contacto/") await page.waitForFunction(() => !document.querySelector('.contact-form button[type="submit"]').disabled);
      await page.waitForFunction(() => [...document.images].every(image => image.complete));
      await page.evaluate(async () => {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        await Promise.all(document.getAnimations().filter(animation => animation.playState === "running").map(animation => animation.finished.catch(() => {})));
      });
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        brokenImages: [...document.images].filter(image => !image.naturalWidth).map(image => image.src),
        elements: [...document.querySelectorAll("header *,main *,footer *")].filter(element => !["SCRIPT", "LINK"].includes(element.tagName)).map(element => {
          const rect = element.getBoundingClientRect(), style = getComputedStyle(element);
          return { tag:element.tagName, className:element.getAttribute("class"), x:rect.x, y:rect.y, width:rect.width, height:rect.height, display:style.display, font:style.font, color:style.color, background:style.backgroundColor, margin:style.margin, padding:style.padding, border:style.border };
        }),
      }));
      const name = route === "/" ? "inicio" : route.split("/").filter(Boolean).join("-");
      await page.screenshot({ path:`agente/output/css-refactor/${phase}/${name}-${width}.png`, fullPage:true });
      results.push({ width, route, status:response.status(), ...state });
    }
  }
  return { phase, results, errors };
}
