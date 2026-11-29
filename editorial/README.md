# Payload editorial local

Aplicación independiente de la web estática. Panel nativo, sin reconstrucción del diseño administrativo. Contrato comercial: `content/editorial-destinations.json` y las pantallas maestras de Figma ya implementadas en la web.

## Instalación y ejecución

Desde la raíz, con npm y Node 24 disponibles:

```powershell
npm ci
npm --prefix editorial ci
npm --prefix editorial run db:migrate:local
npm run cms:dev
```

Abre [http://127.0.0.1:3200/admin](http://127.0.0.1:3200/admin). Crea tu primer usuario administrador en el formulario nativo. No se genera una cuenta ni contraseña del propietario. El secreto aleatorio se guarda en `editorial/.dev.vars`, ignorado por Git. Los datos y archivos persisten en `editorial/.data/cloudflare/v3/`.

Si ya habías creado una cuenta con la disposición inicial sin `v3`, el arranque recupera sus registros nativos únicamente cuando la base actual no tiene usuarios. Conserva contraseña y rol, hace respaldo consistente de ambas bases y mantiene el contenido y las migraciones actuales. Las sesiones anteriores no se trasladan: entra de nuevo en `/admin/login`. Los respaldos privados quedan en `.data/cloudflare/recovery/`, fuera de Git. También puedes ejecutar `npm --prefix editorial run users:recover:local`; si ya existen usuarios actuales no sobrescribe nada.

Versiones fijadas: Payload y adaptadores **3.93.0**, Next editorial **16.4.5**, React **19.3.1**, OpenNext **1.20.17**, Wrangler **4.157.0** y Node local del paquete **24.22.1**. Los scripts npm de `editorial` usan este Node; instalar con el Node global 24.18 puede emitir avisos de motor. La web conserva su propio Next **16.4.6**. No se actualizan sus dependencias para acomodar el CMS.

La migración inicial versionada se aplica a una base nueva. No ejecutar migraciones destructivas sobre una base que ya recibió cambios automáticos de esquema en desarrollo; Payload advierte y requiere revisión. No se importa ni modifica la base del CMS anterior.

Rediseño 2026: `20261129_000526_rediseno_projects_legal` solo agrega columnas y tablas (campos nuevos de Proyectos y el global `legal-info`); no borra ni recrea datos. Antes de aplicarla, detén `cms:dev` y respalda `.data/cloudflare/v3/d1` y `r2`. Si la base tiene la marca de esquema de desarrollo (`dev`), `db:migrate:local` pregunta si continuar; para esta migración aditiva la respuesta es sí. Se comprobó primero sobre una copia y luego sobre la base local (respaldo en `.data/cloudflare/recovery/pre-rediseno-*`).

## Contenido y permisos

| Colección | Alcance |
| --- | --- |
| Textos de las siete páginas | Inicio, Servicios, tres servicios, Nosotros y Contacto. Un campo estable por destino; clave, ruta, nombre oficial y estructura protegidos. Texto plano de 1–280 caracteres. |
| Artículos | Título, slug, resumen, tema, autoría pública, fecha, Lexical, fuentes y servicio relacionado. |
| Proyectos | Título, slug, resumen, naturaleza real, imagen autorizada, contexto, desarrollo y evidencia. Opcionales del rediseño: servicio relacionado e industria (etiquetas, filtro y "Proyectos de este servicio"), enlace al sitio, ficha (dato/valor), captura móvil, título de "Qué se desarrolló" y funciones destacadas. |
| Datos legales del titular | Global `legal-info`: razón social, RUC, domicilio fiscal, correo de privacidad e inscripción ANPD. Alimenta el pie, el Libro de Reclamaciones y la Política de privacidad; lo vacío se muestra como pendiente. |
| Imágenes | PNG/JPEG/WebP hasta 8 MB; nombre, texto alternativo, procedencia y aprobación explícita. Archivos en R2 local. |
| Usuarios | Autenticación nativa de Payload; administrador, publicador y editor de borradores. |

Administradores gestionan usuarios y permisos. Publicadores y administradores aprueban contenido. Editores guardan borradores y no pueden elevar su rol ni publicar. Las siete páginas no se crean/eliminan desde el panel. Payload aporta autosave, historial y versiones; Lexical ofrece formatos de texto, listas, citas, enlaces y encabezados h2/h3 compatibles con el renderizador estático. Los medios no aprobados tienen acceso privado, incluido el binario.

Se inicializan únicamente los siete textos aprobados del diseño. `npm --prefix editorial run content:rediseno -- <carpeta con capturas .webp>` carga y publica, de forma repetible, Mannucci y Paula Pereda (capturas autorizadas por los clientes) y los textos de Inicio y Servicios aprobados en Figma. Los artículos siguen vacíos hasta contar con contenido real. Las cuentas y publicaciones de las pruebas viven en bases desechables.

## Recorrido hasta la web estática

1. Edita un destino y guarda un borrador. Reinicia `cms:dev`: el texto y las versiones se recuperan.
2. Un publicador revisa y usa la acción nativa **Publicar cambios**. Para artículos/proyectos también marca la revisión del contenido y derechos; aprueba las imágenes relacionadas.
3. En otra terminal exporta el contenido publicado:

```powershell
npm run cms:snapshot
```

4. Copia el `revisionId` exacto devuelto y compila:

```powershell
npm run site:build:local -- --snapshot payload-HASH_COMPLETO
npm run site:serve:local
```

Abre [http://127.0.0.1:3180](http://127.0.0.1:3180). Detén Payload y recarga páginas, detalles e imágenes: la web sigue funcionando. Publicar dentro de Payload no sustituye la web automáticamente.

5. Para publicarla en el dominio, versiona esa publicación y súbela a `main`:

```powershell
npm run publication:export
git add content/publication
git commit -m "content: publicar revisión payload-HASH"
```

GitHub Actions restaura `content/publication/`, compila con `site:build:local`, ejecuta `site:test` y despliega en GitHub Pages. Solo viaja el contenido público aprobado del snapshot (sin usuarios, borradores ni secretos).

La exportación no envía credenciales y solo puede leer la vista pública aprobada. Selecciona campos explícitos, convierte Lexical a una representación delimitada y copia imágenes verificadas por hash. No exporta usuarios, sesiones, secretos, borradores ni metadatos privados. Rechaza HTML libre, bloques no soportados y enlaces ejecutables.

Snapshots inmutables: `editorial/.data/publication/snapshots/`. El build valida integridad, compila en una carpeta temporal y comprueba HTML, rutas y medios antes de reemplazar `out/`. Una falla real conserva los bytes anteriores. El manifiesto activo y la salida previa se conservan en `.data/publication/`. Una salida editorial activa protege `out/` frente a un build directo accidental. Para pruebas: `--output editorial/.data/mi-salida`.

Los detalles se generan solo para slugs publicados. Next 16 no acepta rutas estáticas con `generateStaticParams` vacío; `prepare-public-routes.mjs` prepara wrappers ignorados por Git a partir del snapshot, sin slugs ficticios. Las plantillas permanentes están en `src/templates/`.

`npm run typecheck` regenera los tipos de rutas con `next typegen` antes de ejecutar TypeScript, incluyendo después de retirar las rutas desechables de una prueba. Esta operación de lectura no reemplaza la salida editorial protegida.

## Cloudflare local

Se utilizan las integraciones oficiales: [plantilla Payload con Cloudflare D1](https://github.com/payloadcms/payload/tree/main/templates/with-cloudflare-d1), [adaptador D1](https://payloadcms.com/docs/database/sqlite), [almacenamiento R2](https://payloadcms.com/docs/upload/storage-adapters) y [bindings OpenNext](https://opennext.js.org/cloudflare/bindings).

```powershell
npm --prefix editorial run worker:build
# Detén cms:dev antes de probar el mismo estado desde Workers.
npm --prefix editorial run worker:preview
```

Worker local: [http://127.0.0.1:3201/admin](http://127.0.0.1:3201/admin). Usa las mismas vinculaciones y estado D1/R2 que el desarrollo Node. `getPlatformProxy` apunta explícitamente a `v3`, que Wrangler añade a `--persist-to`; se comprobó la equivalencia, no solo la similitud entre bases SQLite.

Fecha de compatibilidad **2026-11-10**, admitida por el workerd instalado. Se retiró la dependencia de middleware Node experimental de OpenNext: host local, origen de escrituras y no-cache se comprueban en los handlers y en el shell nativo. El CMS sigue limitado a loopback. `remote: false`, IDs de desarrollo, sin rutas remotas ni comandos de despliegue. No es una configuración autorizada para exposición administrativa pública.

En Windows, el matcher de exclusiones del trazado de Next 16 no normaliza separadores. `sanitize-traces.mjs` retira del trazado generado las referencias a `.data`, `.wrangler` y `.dev.vars`, y elimina únicamente sus copias verificadas dentro de `standalone`, antes de OpenNext. No toca datos originales. La suite del Worker rechaza paquetes que contengan bases SQLite o el secreto local.

## Pruebas repetibles

Puertos 3220 y 3201 libres; no ejecutar dos suites editoriales simultáneamente:

```powershell
npm run typecheck
npm run cms:typecheck
npm run cms:test
npm run cms:test:worker
npm run site:test
```

`cms:test` usa Payload real con D1/R2 de Wrangler local: registro y login nativos, contraseñas incorrectas, acceso anónimo, roles, validación, claves inmutables, borradores, versiones, reinicios, publicación de siete textos, artículos/proyectos y subida de imágenes. Playwright comprueba el panel y Lexical. También verifica snapshots, HTML escapado, reproducibilidad, rechazo de un build y preservación de bytes, y la web con el CMS detenido.

`cms:test:worker` recompila OpenNext y repite la integración, añadiendo las operaciones contra el ejecutable workerd. La evidencia concreta se escribe en `agente/output/payload/integration.json`; `worker.verified` distingue una suite con Worker real de la prueba de bindings en Node. Capturas: `agente/output/playwright/payload-native-pages.png` y `payload-native-article.png`.

El CMS propio anterior y sus comandos se eliminaron. Sus capturas y reportes históricos se conservan en `agente/output/cms-historico/`; la aplicación editorial activa es únicamente Payload. Las herramientas de navegador están en `agente/scripts/` y los datos reales de Payload permanecen en `editorial/.data/`.

## Límites concretos

No se prueba infraestructura remota ni se habilita el ciclo de publicación remoto. Faltan credenciales y autorización para recursos/despliegues reales. OpenNext advierte sobre soporte Windows; se exige la prueba local anterior antes de atribuir compatibilidad al runtime.

Sin transporte de correo: Payload avisa que los correos de desarrollo se escriben en consola; recuperación de contraseña por correo requiere un adaptador operativo. No se implementa Resend. La web conserva los pendientes comerciales de formulario, WhatsApp y privacidad.

La auditoría de dependencias conserva avisos bajos/moderados transitivos de Drizzle/Payload. Se fijan overrides para evitar los avisos altos/críticos detectados, sin declarar que el CMS está listo para producción.
