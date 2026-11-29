# Sitio comercial local

Base: `f70fd20`. Rama: `feature/public-website`. Diseño: **A — Editorial clara con interacción puntual**, pantallas maestras Hito 2 del [archivo aprobado](https://www.figma.com/design/cK2oJv376tIFV8OISuuSPr?node-id=47-3).

## Abrir

Node.js 24 o superior, desde la raíz:

```powershell
npm ci
npm run build
npm run site:serve:local
```

Abre http://127.0.0.1:3180. Para desarrollo: `npm run dev -- -H 127.0.0.1 -p 3000` y http://127.0.0.1:3000. El servidor estático conserva el mismo puerto usado por las pruebas. Ctrl+C lo detiene.

La integración vigente utiliza [Payload](../editorial/README.md). `npm run cms:dev` abre el panel nativo; después de publicar allí, `npm run cms:snapshot` exporta únicamente contenido aprobado y `npm run site:build:local -- --snapshot payload-HASH` construye la web. El build normal se bloquea cuando existe una salida editorial activa. Guardar borradores sigue sin cambiar la salida pública. Las pruebas y capturas descritas aquí corresponden al incremento de la web; la evidencia nueva está documentada en Payload.

## Cobertura real

| Página o estado                                    | Implementación                                                                                                           | Maestro inspeccionado        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| `/`                                                | Completa; `hero_support` consume la revisión aprobada o el texto inicial del diseño                                      | 28:2; 29:138; 37:597; 38:597 |
| `/servicios`                                       | Completa; tres servicios y enlaces reales                                                                                | 28:94; 29:227                |
| `/servicios/desarrollo-web`                        | Completa; resumen, posibilidades, alcance y preguntas                                                                    | 28:159; 29:287               |
| `/servicios/sistemas-empresariales-personalizados` | Completa                                                                                                                 | 28:241                       |
| `/servicios/aplicaciones-moviles`                  | Completa                                                                                                                 | 28:323                       |
| `/nosotros`                                        | Completa; sin personas, clientes ni cifras inventadas                                                                    | 31:374                       |
| `/contacto`                                        | Formulario visual, validación y estados; entrega pendiente                                                               | 31:431; 32:588               |
| `/proyectos`                                       | Índice visible y vacío real                                                                                              | 31:273                       |
| `/articulos`                                       | Índice técnico vacío real                                                                                                | 31:501                       |
| Detalle de proyecto/artículo                       | Componentes tipados en `project-detail.tsx` y `article-detail.tsx`; no se emiten URLs de detalle mientras no haya contenido real | 31:322; 31:545               |
| URL inexistente o retirada                         | HTTP 404 con documento diseñado; tampoco aparecen en índices o sitemap                                                   | 40:597; 40:673               |
| Error temporal                                     | Límite de error de Next con reintento; no representa un servidor remoto ni un estado 503 del hosting                     | 40:749                       |
| Menú móvil                                         | Navegación funcional, cierre, Escape y ciclo/devolución de foco                                                          | 40:825                       |
| `/privacidad`                                      | Aviso factual del estado actual del formulario; requiere política operativa antes del lanzamiento                        | Sin maestro propio           |

El contenido editorial se mantiene completo entre dispositivos, con reflujo continuo. Algunas variantes móviles de Figma abreviaban textos; se ha conservado una sola versión para evitar diferencias editoriales entre dispositivos. Las alturas fluyen con el texto, en vez de fijarse a las láminas.

## Pruebas y evidencia

```powershell
npm run typecheck
npm run cms:typecheck
npm run build
npm run site:test
npm run cms:test
```

Pasaron todos estos comandos. Playwright verificó 40 combinaciones de ruta/ancho: 1440, 834, 390 y 320 px, sin desbordamientos, imágenes rotas ni errores de consola en las rutas públicas. Se probaron los cinco destinos principales, los tres servicios, menú con teclado, validaciones, foco del primer error, contacto solo por teléfono, conservación del texto, ausencia de POST y bloqueo de envío sin JavaScript. Se comprobó HTTP 404 real; esa solicitud inválida genera el mensaje de recurso 404 esperado en consola, y se prueba aparte de las rutas válidas.

`agente/output/playwright/` contiene las 40 capturas, las de menú/validación/404 y los JSON de resultados. Se conservan en Git las cuatro capturas de Inicio, menú y validación, y los resultados JSON; las demás capturas se pueden regenerar con los scripts de navegador de `agente/scripts/`. El código del CMS anterior se eliminó; sus capturas históricas están en `agente/output/cms-historico/`.

Con `site:serve:local` ejecutándose, los scripts se pueden repetir con Playwright CLI:

```powershell
npx --yes --package @playwright/cli playwright-cli --config agente/playwright.config.json -s=poqata-public open http://127.0.0.1:3180 --headed
npx --yes --package @playwright/cli playwright-cli -s=poqata-public --raw run-code --filename agente/scripts/browser-check.js
npx --yes --package @playwright/cli playwright-cli -s=poqata-public goto http://127.0.0.1:3180/contacto/
npx --yes --package @playwright/cli playwright-cli -s=poqata-public --raw run-code --filename agente/scripts/browser-interactions.js
npx --yes --package @playwright/cli playwright-cli -s=poqata-public --raw run-code --filename agente/scripts/browser-navigation.js
```

## Compatibilidad concreta

Next 16.4.2 exporta en Windows algunos segmentos RSC como carpetas, pero el navegador solicita nombres separados por puntos. `normalize-static-export.mjs` añade los nombres esperados al artefacto. Lo ejecutan `postbuild` y el build editorial, antes de verificar y sustituir la salida. No se modifica Next ni se consulta D1 desde la web. El servidor de archivos ahora resuelve directorios y sirve el documento 404 con su código HTTP.

## Pendiente antes del lanzamiento

- Destinatario operativo, transporte real del formulario, protecciones del endpoint y política de privacidad completa. El adaptador actual rechaza el envío; solo una confirmación real de entrega podrá activar el estado de confirmación.
- Número de WhatsApp verificado por el propietario. No hay enlace a un número de ejemplo.
- Primeros proyectos/artículos reales, permisos, imágenes y fuentes aprobadas. Sus slugs ya se conectan a las plantillas mediante snapshots de Payload.
- Revisión visual del propietario y auditoría completa de accesibilidad. Se verificaron controles concretos; no se declara conformidad integral con WCAG 2.2 AA.
- Configurar URL canónica y hosting autorizado, y comprobar sus códigos/rutas al habilitar un despliegue. No se realizó push ni cambio remoto.

Los SVG de marca son copias de los oficiales existentes. Geist se sirve localmente con su licencia OFL (rediseño 2026; reemplaza a DM Sans). No se generaron imágenes ni testimonios.
