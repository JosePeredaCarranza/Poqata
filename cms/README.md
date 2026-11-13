# CMS local — incremento 03

> Referencia histórica preservada. El CMS definitivo está en [editorial/](../editorial/README.md). Los comandos `cms:*` actuales ejecutan Payload; los comandos antiguos descritos debajo corresponden al commit `f70fd20`. No iniciar este CMS junto a Payload. Sus regresiones siguen disponibles como `legacy:cms:typecheck`, `legacy:cms:test`, `legacy:cms:test:d1` y `legacy:cms:test:publication`.

Base aceptada: `a2fac55` (`codex/cms-seven-pages-d1`). Trabajo local en `codex/cms-local-publication`. Node.js 24 o superior. Las siete páginas y el editor del incremento 02 siguen disponibles.

## Recorrido editorial local

Desde la raíz del repositorio:

```powershell
npm ci
npm run cms:dev
```

Abre `http://127.0.0.1:3100`, entra a **Textos del sitio → Inicio**, edita `hero_support` y guarda. Anota el número de revisión que muestra el editor. Detén el servidor con Ctrl+C, vuelve a ejecutar `npm run cms:dev` y comprueba el texto exacto y la vista previa privada. El inicio aplica las migraciones a D1 local y levanta Wrangler en `127.0.0.1:3199`; el CMS usa ese D1 para guardar, leer y previsualizar borradores. El estado persiste en `cms/.data/d1-cms/`, ignorado por Git. El archivo anterior `cms/.data/editorial.sqlite`, si existe, se importa una sola vez como respaldo de solo lectura y permanece intacto. Después, D1 es la fuente del recorrido normal.

Con el CMS en marcha, en otra terminal:

```powershell
npm run cms:approve:local -- --version 3
npm run site:build:local -- --approval inicio-hero_support-v3-<hash-de-64-caracteres>
npm run site:serve:local
```

Sustituye `3` por la revisión guardada y copia el `approvalId` exacto que imprime el primer comando. La aprobación selecciona únicamente la revisión actual de Inicio; una revisión obsoleta se rechaza. Guardar o aprobar no recompila la web. `site:build:local` lee la copia aprobada de D1, verifica su hash y construye un export estático en un directorio temporal. Comprueba el HTML, los archivos y las rutas HTTP antes de sustituir `out/`. Si Next falla, la última salida válida permanece. El comando imprime **«compilación local verificada»**, el hash de contenido, el hash del artefacto y las rutas comprobadas. El servidor de archivos usa `http://127.0.0.1:3180` y se detiene con Ctrl+C.

Los snapshots y el manifiesto activo se guardan en `cms/.data/publication/`. La salida previa se conserva en `cms/.data/publication/previous/`. Una compilación directa con `npm run build` se bloquea cuando ya hay un artefacto local aprobado; usa `site:build:local` para actualizarlo. Para una salida de prueba aislada, `site:build:local` admite `--output cms/.data/mi-salida`.

## Pruebas

```powershell
npm run cms:typecheck
npm run typecheck
npm run build
npm run cms:test
npm run cms:test:d1
npm run cms:test:publication
```

Ejecuta `npm run build` antes de `cms:test`, que comprueba la exportación pública inicial. Si ya existe `cms/.data/publication/active.json`, omite ese build directo: la prueba `cms:test:publication` usa salidas aisladas y verifica su propia versión inicial. `cms:test` conserva la regresión sobre SQLite de Node y no comparte la base del CMS normal. `cms:test:d1` aplica el esquema y prueba el adaptador en D1 local con Wrangler. `cms:test:publication` comprueba importación local, guardado y recuperación tras reiniciar, vista previa, aprobación, separación de borradores posteriores, HTML escapado, compilación repetible, fallo real del build con conservación del artefacto anterior, versión obsoleta, y HTTP 200 para `/`, `/robots.txt`, `/sitemap.xml` y `/manifest.webmanifest`. Deja un resumen sin contenido privado en `cms/evidence/increment-03-local.json`.

## Límites

La operación de aprobación es una acción de desarrollo por CLI. El Worker y el CMS se ligan a loopback y comprueban host y origen; la cabecera local entre procesos no es autenticación de producción. No hay acceso administrativo público ni ciclo remoto de publicación. Solo `hero_support` de Inicio entra en el snapshot público; los otros seis destinos siguen siendo borradores privados. SQLite de Node permanece para la regresión y la importación inicial. No se usan D1 remoto, R2, Resend, artículos, proyectos ni colaboradores.
