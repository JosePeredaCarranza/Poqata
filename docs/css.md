# Estilos por recurso

Cada componente importa su CSS junto al archivo TSX del mismo nombre: `site-header.tsx` → `site-header.css`, `contact-form.tsx` → `contact-form.css`, `service-detail.tsx` → `service-detail.css`, etc. Las páginas usan nombres de ruta: `inicio.css`, `servicios/servicios.css`, `nosotros/nosotros.css`, `contacto/contacto.css` y `privacidad/privacidad.css`.

`app/globals.css` contiene únicamente tokens, reset, tipografía, utilidades compartidas y la preferencia de movimiento reducido. `layout.css` pertenece al layout; `error.css`, al estado de error. Las piezas compartidas pequeñas, como `step-number.css`, `field-hint.css` y `collection-note.css`, se importan donde se usan.

Se conservan los nombres semánticos de las clases existentes. Los selectores específicos de una página parten de su clase de recurso, y las variantes de un componente permanecen en su CSS. Los ajustes responsive están junto a las reglas base del recurso. Los imports de estilos específicos se escriben después de las dependencias del componente; los estilos globales se cargan primero en el layout.

Para movimiento, usar `--motion-fast` (180 ms), `--motion-base` (280 ms) y `--motion-ease`. Animar propiedades concretas, sin `transition: all`. El menú móvil entra y sale mediante opacidad y desplazamiento suave; al cerrar se vuelve inerte y se devuelve el foco. `prefers-reduced-motion` desactiva transiciones y animaciones.

Antes de editar un recurso, revisar su diff actual y preservar los cambios locales del propietario. La separación del CSS conservó el logo a 190 px en escritorio, el texto personalizado de Inicio y la retirada de la nota del diagrama.

La [evidencia de verificación](../agente/output/css-refactor/verification.json) registra 52 capturas idénticas al estado anterior, navegación, formulario y movimiento reducido. Las capturas completas y los artefactos de comparación quedan ignorados dentro de `agente/output/css-refactor/`; las fichas sintéticas usadas para probar detalles no se incorporan a la web pública.

Para volver a comprobar la compilación local con el contenido aprobado vigente:

```powershell
$revision = (Get-Content -Raw editorial/.data/publication/active.json | ConvertFrom-Json).revisionId
npm run site:build:local -- --snapshot $revision
npm run typecheck
npm run site:test
```
