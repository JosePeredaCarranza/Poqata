# CMS local — incremento 01

Base: rama `codex/cms-foundation` creada desde `main` en el commit `e4aa8c4362714a0a9086040a8a7020148f9466b3`. La PoC en `poc/architecture-validation` no forma parte del producto.

## Ejecutar

Desde la raíz del repositorio, con Node.js 24 o superior y dependencias instaladas:

```powershell
npm ci
npm run cms:dev
```

Abrir `http://127.0.0.1:3100`. El comando aplica la migración antes de iniciar. La base se guarda en `cms/.data/editorial.sqlite` y no se versiona. Reiniciar el proceso no borra el borrador.

Para migrar manualmente: `npm run cms:migrate`. La migración `cms/migrations/0001_editorial_texts.sql` usa SQL compatible con SQLite/D1; este incremento usa solo SQLite de Node en la computadora local. No se creó D1 remoto ni se incluyó Wrangler como dependencia.

## Verificar

```powershell
npm run cms:typecheck
npm run build
npm run typecheck
npm run cms:test
```

El test de integración usa una base temporal, inicia el CMS, guarda un borrador con espacios conservados, reinicia el proceso y comprueba recuperación exacta, validación, conflicto de versión, texto HTML escapado y ausencia del borrador en la exportación pública. Requiere que el puerto 3100 esté libre y que `npm run build` se haya ejecutado antes. Para comprobar cambios sin guardar con teclado: abrir Textos → Inicio, modificar el campo, pulsar Tab hasta Textos del sitio y Enter; el diálogo debe mantener foco y permitir continuar o descartar. Recargar o cerrar la pestaña con cambios pendientes debe mostrar la advertencia del navegador. Si se usa Atrás en la navegación interna, el texto pendiente se conserva en el almacenamiento de sesión del navegador y se recupera al volver a Inicio.

Capturas móviles: [índice](evidence/text-index-mobile.png), [editor](evidence/editor-mobile.png), [aviso de salida](evidence/unsaved-mobile.png), [vista previa](evidence/preview-mobile.png).

## Alcance y seguridad

El CMS corre solo con `NODE_ENV=development`, variable local de arranque y servidor ligado a `127.0.0.1`. La API comprueba host/origen y no tiene autenticación productiva. El sitio principal sigue con exportación estática y no incluye el código ni los datos del CMS. No se han implementado publicación, despliegue, usuarios, artículos, proyectos, imágenes ni edición de las otras seis páginas. No desplegar esta aplicación: el incremento 02 deberá reemplazar el acceso provisional por autenticación y autorización reales antes de cualquier exposición de red.

La interfaz sigue las pantallas aprobadas de Figma para panel, índice, editor y aviso de salida. El logo blanco y el logo sobre fondo claro se copiaron del kit local sin modificar el original. La descarga temporal de activos de Figma falló por DNS del entorno; las variantes oscuras aún pendientes de validación no se usaron. DM Sans no estaba disponible localmente: se emplea una familia de sistema como reserva.
