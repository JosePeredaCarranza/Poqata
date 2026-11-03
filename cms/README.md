# CMS local — incremento 02

Base aceptada: `ea5c9a4` (`codex/cms-foundation`). Este incremento se desarrolla en `codex/cms-seven-pages-d1`. La PoC histórica y los archivos de marca sin seguimiento permanecen fuera del producto.

## Iniciar y usar

Desde la raíz, con Node.js 24 o superior:

```powershell
npm ci
npm run cms:dev
```

Abre `http://127.0.0.1:3100`, entra a **Textos del sitio** y selecciona cualquiera de las siete páginas. Cada una tiene un campo comercial con clave fija. Guarda el borrador, detén el servidor con Ctrl+C, vuelve a iniciarlo y revisa el contenido y su vista previa. `cms/.data/editorial.sqlite` conserva los borradores entre reinicios y está ignorado por Git. La migración se aplica al iniciar o mediante `npm run cms:migrate`.

Las páginas son Inicio (`hero_support`), Servicios (`overview`), Desarrollo web (`intro`), Sistemas empresariales personalizados (`intro`), Aplicaciones móviles (`intro`), Nosotros (`intro`) y Contacto (`intro`). La clave compuesta `(page_key, field_key)` identifica cada texto. Los nombres oficiales, rutas, navegación y estructura visual no son editables.

## Verificar

```powershell
npm run cms:typecheck
npm run build
npm run typecheck
npm run cms:test
npm run cms:test:d1
```

`cms:test` usa SQLite de Node en una base temporal y el puerto local 3110, separado del CMS normal en 3100. Comprueba los siete editores y borradores, reinicio, contenido exacto, conflictos, validación, vista previa con HTML escapado y ausencia de los borradores en la exportación pública. Requiere haber ejecutado `npm run build` para disponer de `out/index.html`.

`cms:test:d1` usa Wrangler 4 como dependencia de desarrollo, aplica **solo** `cms/migrations/0001_editorial_texts.sql` a un D1 local temporal y levanta un Worker de prueba en `127.0.0.1:3199`. El Worker importa el mismo contrato editorial y el adaptador de `cms/lib/d1-repository.ts`. Se verifican lectura de valores iniciales, inserción de los siete campos, actualización condicionada por versión, conflicto, validación y recuperación exacta tras reiniciar Wrangler. El estado temporal se elimina al terminar. `cms/wrangler.d1-local.jsonc` contiene un ID ficticio y no define recurso remoto utilizable.

## Alcance

El CMS Next.js sigue usando **SQLite de Node** para su ruta API, editor y vista previa. El adaptador D1 se verificó en el Worker local de prueba; no se ha conectado al CMS Next.js ni se ha probado en Cloudflare remoto. `cms/lib/draft-repository.ts` concentra el contrato, las consultas parametrizadas y la lógica de revisión que comparten ambos adaptadores.

El CMS solo arranca en desarrollo, ligado a `127.0.0.1`, con comprobaciones de host y origen para las escrituras. No tiene autenticación productiva y no debe exponerse a la red. Guardar un borrador no modifica el sitio estático, no despliega y no envía solicitudes a Cloudflare remoto. Quedan fuera publicación, usuarios, R2, Resend, artículos, proyectos e imágenes.

Los enlaces y la recarga advierten sobre cambios sin guardar; la navegación Atrás conserva el texto pendiente en el almacenamiento de sesión para recuperarlo al volver. Las capturas del incremento 01 permanecen en `cms/evidence/`; la interfaz del índice ahora habilita los siete destinos.
