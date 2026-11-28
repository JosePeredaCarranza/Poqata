# Instrucciones del agente

La raíz del producto es la carpeta padre de `agente/`. El trabajo auxiliar del agente debe quedar dentro de esta carpeta.

- Web pública: `../src/`, recursos públicos en `../public/` y contrato editorial en `../content/`.
- Payload: `../editorial/`. Sus datos locales y secretos permanecen en `../editorial/.data/` y `../editorial/.dev.vars`; no se trasladan ni se incluyen en Git.
- Antes de modificar Next.js, leer las guías de las versiones instaladas en `../node_modules/next/dist/docs/` o `../editorial/node_modules/next/dist/docs/`, según la aplicación.
- `agentRules: false` evita que Next regenere copias de estas instrucciones en las aplicaciones. Mantener las instrucciones centralizadas aquí.
- Diseño aprobado y materiales originales: `diseno/`. Preservar los SVG oficiales usados por la web.
- Experimentos: `experimentos/`. Trabajos y modelos de Poqi: `poqi/`.
- Automatización de navegador: `scripts/`, usando `playwright.config.json`. Capturas y evidencias: `output/`; los registros de sesión permanecen en `.playwright-cli/`.
- Las pruebas funcionales de Payload pertenecen a `../editorial/tests/`. Los scripts de compilación, snapshots y servidor del producto permanecen en `../scripts/`.
- El CMS propio anterior se eliminó por decisión del propietario. No restaurar sus comandos, esquema o compatibilidad editorial.
- No crear recursos remotos, cambiar DNS, desplegar producción ni hacer push sin autorización.
- Antes de editar, revisar el contenido y el diff actuales. Conservar los cambios del propietario; si un archivo cambia durante el trabajo, integrar sus cambios sin sobrescribirlos. Informar de los errores detectados y proponer una alternativa mejor, sin deshacer su trabajo.
- Las animaciones y transiciones de la UI existente y de los cambios futuros deben ser suaves. Usar los tiempos y curvas compartidos de movimiento y respetar `prefers-reduced-motion`.
