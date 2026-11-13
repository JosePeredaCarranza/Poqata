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
- [CMS local y recorrido de aprobación editorial](cms/README.md).
- [Sistema visual implementado](DESIGN.md).

El campo `hero_support` conserva el flujo D1 local → aprobación → snapshot → build. Si ya existe una compilación editorial activa, usa el comando `site:build:local` documentado en el CMS para actualizarla. Guardar borradores no publica contenido.

El formulario aún no entrega consultas y WhatsApp espera un número operativo confirmado. No se incluyen proyectos ni artículos ficticios. La rama de trabajo es `codex/public-website`; no se realizó push ni despliegue remoto.
