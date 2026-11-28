# Cabecera y hero de Inicio

Implementación acotada al primer bloque del [Figma actual](https://www.figma.com/design/8gkf3mtsNehFI6mpu5FZck/?node-id=28-2). Referencia de escritorio: 1920 × 993 px. Se incorporó la última redacción consultada: «Software para las necesidades de tu negocio».

- `src/components/home-hero.tsx` y `home-hero.css`: fondo original, titular, texto editorial, CTA y las tres etapas en HTML.
- `src/components/site-header.tsx` y `site-header.css`: variante exclusiva de Inicio con navegación dividida y logo centrado. Las otras rutas conservan su cabecera.
- `public/images/home-hero/`: PNG y tres SVG originales descargados de Figma. Los archivos de Blender y las imágenes locales anteriores se conservan.
- `src/app/inicio.css`: conserva los estilos de las secciones inferiores; las reglas del hero anterior se sustituyeron por el recurso nuevo.

El CTA abre `/contacto/`. Se conserva el menú con cierre suave, Escape, devolución del foco y movimiento reducido. Los tamaños tablet y móvil son adaptaciones funcionales de este bloque; sus maestros en Figma todavía pertenecen a la versión anterior.

El contenido aprobado de Payload sigue alimentando `hero_support` mediante el snapshot durante la compilación. El texto por defecto, cuando no se carga un snapshot, es «Tus procesos automatizados con software». No se modifica ni se publica contenido del CMS al cambiar el frontend.

Vista de desarrollo con recarga automática:

```powershell
npm run dev -- --hostname 127.0.0.1 --port 3190
```

Para reconstruir la salida estática con el contenido aprobado vigente:

```powershell
$revision = (Get-Content -Raw editorial/.data/publication/active.json | ConvertFrom-Json).revisionId
npm run site:build:local -- --snapshot $revision
npm run typecheck
npm run site:test
```

La evidencia resumida está en `agente/output/home-hero/verification.json`. Las referencias y capturas de comprobación permanecen fuera de Git en esa misma carpeta.
