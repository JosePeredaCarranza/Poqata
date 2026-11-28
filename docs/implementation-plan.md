# Implementación vigente

Base funcional: `d4b83b8`. Rama nueva: `feature/payload-editorial`.

1. **Web comercial primero.** Se conserva la implementación de las pantallas maestras Hito 2: siete páginas, índices de proyectos y artículos, detalles, navegación responsive, contacto, 404 y SEO. Su desarrollo y ejecución no requieren Payload. La cobertura visual está en [public-website.md](public-website.md).
2. **Payload definitivo.** Aplicación aislada en `editorial/`, con panel nativo en español, autenticación, roles, borradores, versiones, Lexical e imágenes. El contrato funcional de Figma orienta campos y permisos; no se reconstruye el panel. Siete destinos fijos con claves protegidas; sin editor libre de páginas.
3. **Contenido aprobado al build.** Exportación anónima de registros publicados y medios autorizados → snapshot con hash → build estático verificado → sustitución local de la salida. Se comprueba que funciona con el CMS detenido y que un fallo conserva el artefacto anterior.
4. **Cloudflare comprobado por capas.** Adaptadores oficiales de D1 y R2 con Wrangler local. La evidencia de pruebas y el estado concreto del bundle Workers se documentan en [editorial/README.md](../editorial/README.md). No se infiere compatibilidad solo por utilizar SQLite.
5. **Separación del proyecto.** El CMS propio anterior, sus bases y sus comandos se eliminaron por decisión del propietario. La web está en `src/`, Payload en `editorial/` y las instrucciones, herramientas, experimentos, capturas y trabajos de Poqi en `agente/`. Las evidencias históricas se conservan allí como archivos de referencia, sin código editorial activo.

Bloqueos comerciales para lanzamiento: destinatario y transporte real del formulario, número operativo de WhatsApp, política de privacidad y revisión final del propietario. Se mantiene el frontend completo y navegable mientras se resuelven. No hay recursos remotos, DNS, publicación de producción ni push en este incremento.
