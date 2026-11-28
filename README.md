# Poqata

Sitio comercial de Poqata con Next.js estático, implementado desde las pantallas maestras Hito 2 de Figma. Incluye las siete páginas comerciales, Proyectos y Artículos con estados vacíos reales, navegación responsive, formulario accesible y página 404.

Con Node.js 24 o superior:

```powershell
npm ci
npm run build
npm run site:serve:local
```

Abre [http://127.0.0.1:3180](http://127.0.0.1:3180). Para desarrollo: `npm run dev -- -H 127.0.0.1 -p 3000`.

- [Cobertura, comandos, capturas, pruebas y pendientes](docs/public-website.md).
- [Payload local y publicación estática comprobable](editorial/README.md).
- [Plan de implementación actualizado](docs/implementation-plan.md).
- [Sistema visual implementado](agente/diseno/DESIGN.md).
- [Herramientas y materiales del agente](agente/README.md).
- [Organización del CSS por recurso](docs/css.md).

La web está en `src/`, Payload en `editorial/` y los materiales auxiliares en `agente/`. Esta última carpeta concentra las instrucciones de Codex, el diseño, las PoC, las capturas, las pruebas de navegador y los trabajos de Poqi. `scripts/` contiene únicamente herramientas operativas del producto; `docs/` conserva la documentación. El CMS propio anterior se eliminó.

Payload es el único CMS activo. Se instala por separado con `npm --prefix editorial ci` y se inicia con `npm run cms:dev`. Abre [su panel nativo](http://127.0.0.1:3200/admin) y crea tu primer administrador; no hay credenciales predeterminadas. Sus datos usan D1 y R2 locales mediante las integraciones oficiales.

Los siete destinos, artículos, proyectos e imágenes aprobadas entran en snapshots inmutables para el build. La web servida no consulta Payload. Guardar un borrador o publicar dentro de Payload no reemplaza `out/`: la compilación y su activación son pasos locales explícitos. Consulta el recorrido y las pruebas en `editorial/README.md`.

El formulario aún no entrega consultas y WhatsApp espera un número operativo confirmado. No se incluyen proyectos ni artículos ficticios. Rama: `feature/payload-editorial`, desde `d4b83b8`; sin push ni despliegue remoto.
