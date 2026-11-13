# Trabajo del agente

Esta carpeta separa las instrucciones, herramientas y materiales de trabajo del código de la web y de Payload.

| Ruta | Contenido |
| --- | --- |
| `AGENTS.md` | Instrucciones centralizadas para trabajar en el repositorio. |
| `diseno/` | Sistema visual, configuración de diseño y materiales de reconstrucción de marca. |
| `experimentos/` | PoC y recursos experimentales retirados de la carpeta pública. |
| `poqi/` | Modelos, fuentes, renders, archivos ZIP y registros de los trabajos de Poqi. |
| `scripts/` | Revisiones automatizadas de navegador y comprobación de la web estática. |
| `output/` | Capturas y evidencia de pruebas; incluye registros históricos del CMS eliminado. |
| `.playwright-cli/`, `.wrangler/` | Registros y temporales de las herramientas del agente. |

La web vive en `../src/`; Payload vive en `../editorial/`. Las dependencias y salidas generadas de cada aplicación permanecen junto a su aplicación.

Las pruebas públicas se ejecutan desde la raíz con `npm run site:test`. Para Playwright CLI, usa siempre la configuración de esta carpeta:

```powershell
npx --yes --package @playwright/cli playwright-cli --config agente/playwright.config.json -s=poqata-public open http://127.0.0.1:3180 --headed
npx --yes --package @playwright/cli playwright-cli -s=poqata-public --raw run-code --filename agente/scripts/browser-check.js
```

Los materiales grandes de Poqi, la marca original, las PoC y los registros locales se conservan en disco y quedan ignorados por Git, como antes de su traslado.

La opción `--config` se pasa al abrir la sesión; los comandos siguientes reutilizan esa configuración. Sus registros se guardan dentro de `agente/.playwright-cli/`.
