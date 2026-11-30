# Rediseño 2026 · Traspaso de diseño a desarrollo

Fuente de verdad visual: Figma, archivo `8gkf3mtsNehFI6mpu5FZck` (Poqata — Exploración UX/UI), página **"H2 · 03 Sitio comercial · Escritorio 1920 (trabajo)"** (`2105:758`). Diseño aprobado por el propietario el 28-11-2026. Reemplaza el diseño Hito 2 (DM Sans) que hoy implementa `src/`.

## Cómo leer Figma
- **Guía de trabajo** `2158:1208`: color, tipografía, retícula, componentes, forma, reglas de contenido, navegación/teclado, formulario y pendientes.
- **Componentes** (sección `2144:2538`): `R / Botón` `2114:794` (Primario · Secundario · Sobre oscuro × Default · Hover · Presionado), `R / Tarjeta servicio` `2115:772`, `R / Tarjeta proyecto` `2126:1065` (Escritorio · Móvil), `R / Tarjeta artículo` `2139:1118`. Sus descripciones incluyen la interacción.
- Cada sección = una página, con Escritorio 1920 · Tablet 834 · Móvil 390:

| Página | Escritorio | Tablet | Móvil |
| --- | --- | --- | --- |
| 01 Inicio | 2114:795 | 2121:803 | 2123:845 |
| 02 Servicios | 2130:992 | 2131:980 | 2132:992 |
| 03 Desarrollo web | 2134:977 | 2136:1094 | 2136:1340 |
| 04 Sistemas empresariales | 2134:1194 | 2137:1094 | 2137:1285 |
| 05 Aplicaciones móviles | 2134:1400 | 2137:1476 | 2137:1667 |
| 06 Nosotros | 2138:1100 | 2143:1059 | 2143:1185 |
| 07 Proyectos | 2138:1214 | 2143:1311 | 2143:1455 |
| 08 Detalle de proyecto (Mannucci) | 2138:1302 | 2157:1208 | 2157:1444 |
| 09 Artículos técnicos | 2139:1135 | 2144:1158 | 2144:1315 |
| 10 Detalle de artículo | 2139:1280 | 2144:1472 | 2144:1633 |
| 11 Contacto | 2142:1152 | 2144:1794 | 2144:1929 |
| 11.4 Estados del formulario | 2161:1263 | — | — |
| 12 404 | 2142:1281 | 2144:2064 | 2144:2143 |
| 13 Contenido retirado | 2142:1357 | 2144:2222 | 2144:2301 |
| 14 Error temporal | 2142:1433 | 2144:2380 | 2144:2459 |
| 15 Menú móvil abierto | — | — | 2142:1509 |

## Sistema
- **Tipografía:** Geist (reemplaza DM Sans). Títulos SemiBold con seguimiento negativo (−2 % a −3,5 %); cuerpo Regular 18–22 / 150 %. Escala: 96→64→42 · 80→56→32 · 64→46→32 · 48→38→30 (escritorio → tablet → móvil).
- **Color:** marino `#101D32`, marino profundo `#0A2242`, naranja `#C65C38` (hover `#B04F2E`), durazno `#FAAB90`, fondo `#F6F8FA`, panel `#E9EDF2`, blanco. Error `#B03A2E`, éxito `#2E7D5A` (solo formulario).
- **Retícula:** contenedor 1440 con márgenes 240 (escritorio), 40 (tablet), 20 (móvil). Secciones con padding vertical 160 / 116 / 88. Probado a 360 px.
- **Forma:** botones y píldoras radio 999; bloques 32; tarjetas 24; campos e íconos 14–18; bordes 1 px marino al 8–16 %.
- **Logo:** el oficial existente (no redibujar).

## Escala en pantalla (ajuste posterior a la implementación)

**Qué pasó.** Figma está diseñado a tamaño de lienzo de 1920 px y la primera implementación lo replicó 1:1, sin definir cómo escalar con el **viewport** (el área útil del navegador, no la resolución del monitor). En pantallas reales se veía grande:

- en laptops (1280–1536 px) y en un viewport de 1920×945, el hero con título de 96 px no entraba en la **primera pantalla** (above the fold);
- las ilustraciones y capturas estaban en cajas de alto fijo, así que al cambiar el ancho la **relación de aspecto** de la caja dejaba de coincidir con la de la imagen y se recortaban.

**Cómo quedó.**

- El escritorio usa **escala fluida**: las medidas escalan proporcionalmente al ancho de la ventana. A 1920 px el sitio se ve al **74 %** del Figma; desde 1557 px hacia abajo se mantiene en **60 %**.
- Tablet y móvil no cambian. El contenedor de 1440 px y los márgenes de 40 px no escalan.
- El texto tiene mínimos legibles: el cuerpo nunca baja de ~15,7 px.
- El hero de Inicio tiene menos aire arriba (72 en lugar de 104 en medidas de diseño) para entrar completo en 1920×945.
- Ilustraciones (3:2) y capturas (16:10) siguen su proporción y no se recortan.

Detalle técnico en `agente/diseno/DESIGN.md` (`--sc`).

| Elemento | Figma | Web a 1920 | Web a 1440 |
|---|---|---|---|
| Título display | 96 | 71 | 58 |
| Título de página | 80 | 59 | 48 |
| Título de sección | 64 | 47 | 38 |
| Subtítulo | 48 | 36 | 29 |
| Título de tarjeta | 32 | 24 | 21 |
| Cuerpo | 18 | 15,7 | 15,7 |
| Espacio entre secciones | 160 | 118 | 96 |

**Para próximos diseños.**

1. Diseñar el escritorio en un frame de **1440 px** (lo más común en laptops) y revisar también **1366×657** y **1920×945**.
2. Definir la **escala fluida**: tamaño mínimo y máximo de cada estilo de texto y espaciado.
3. Marcar la **primera pantalla** en el frame: el hero debe entrar completo.
4. Dar a cada imagen una **relación de aspecto fija** (3:2, 16:10), no un alto fijo.
5. Tomar los valores reales de la tabla como base, o actualizar el Figma con ellos para que diseño y web coincidan.

## Contenido y reglas
- Textos reales del sitio; frases nuevas aprobadas en Figma. Lenguaje simple, sin jerga.
- Sin etiquetas encima de los títulos. Nada inventado (cifras, clientes, testimonios).
- "Ejemplo" (artículos) y "Borrador / Pendiente de completar" (Mannucci → Evidencia y límites) son marcadores de diseño: no se publican así.
- Imágenes: ilustraciones 3D generadas en la paleta de marca + capturas reales de proyectos. Exportarlas desde Figma y optimizarlas (WebP/AVIF, tamaños responsive, `alt` descriptivo).

## Cambios de datos (Payload)
- **Proyectos:** agregar `relatedServiceSlug` (igual que Artículos) e `industry` (texto). Se usan en etiquetas, filtros de `/proyectos` y "Proyectos de este servicio" en cada servicio.
- Cargar Mannucci y Paula Pereda como contenido publicado (ambos clientes autorizaron el uso de sus capturas).
- Servicios sin proyectos no muestran esa sección (nunca un bloque vacío).

## Interacción y movimiento
Plan completo en `docs/animaciones.md`. Resumen: un momento protagonista por página; solo `transform`/`opacity`/`clip-path`; ease-out `cubic-bezier(0.23,1,0.32,1)`; botones `scale(0.97)` al presionar; hover solo con `(hover:hover) and (pointer:fine)`; `prefers-reduced-motion` sin desplazamientos.

## Accesibilidad
WCAG 2.2 AA. Menú móvil con `aria-expanded`/`aria-controls`, foco al primer enlace y retorno al botón, Escape cierra. Formulario: etiquetas persistentes, foco al primer error, botón bloqueado al enviar, "aceptado" no implica "leído", error conserva contenido y ofrece WhatsApp.

## Pendientes operativos
Número de WhatsApp y correo operativo, entrega real del formulario, aviso de privacidad, política 404/410 para URL antiguas.

## Recursos visuales

Los originales en alta resolución usados en Figma están en `design/rediseno-2026/recursos/`, separados en `ilustraciones/` (generadas con ChatGPT en la paleta de marca), `proyectos/` (capturas reales de clientes, con uso autorizado) y `descartadas/`. El `README.md` de esa carpeta indica en qué página y sección se usa cada archivo. Para la web se exportan optimizados (WebP/AVIF, tamaños responsive) a `public/images/`; los originales no se sirven tal cual.

## Páginas legales (Perú)

Obligatorias para un sitio que ofrece servicios: Libro de Reclamaciones virtual (Ley 29571; D.S. 011-2011-PCM modificado por D.S. 101-2022-PCM) y Política de privacidad (Ley 29733; D.S. 016-2024-JUS). Como el sitio usará Google Analytics, también hay Política de cookies y aviso de consentimiento: GA solo se carga si la persona acepta.

| Página | Escritorio | Tablet | Móvil |
| --- | --- | --- | --- |
| 16 Libro de Reclamaciones | 2170:1281 | 2176:1764 | 2176:1996 |
| 17 Política de privacidad | 2172:1287 | 2176:2228 | 2176:2465 |
| 18 Política de cookies | 2173:1293 | 2176:2702 | 2176:2864 |

- 16.4 Hoja registrada (confirmación): 2175:1758.
- 19 Aviso y preferencias de cookies (sección 2174:1298): aviso escritorio 2174:1299, preferencias escritorio 2174:1534, aviso tablet 2174:1793, aviso móvil 2174:2048, preferencias móvil 2174:2299.
- Contacto: casilla de consentimiento no premarcada en 11.1–11.3 y en los estados 11.4 (error si no se marca en "Validación").
- Pie (todas las páginas): fila legal con "© 2026 Poqata", razón social y RUC, y enlaces a Política de privacidad, Política de cookies y Configurar cookies (reabre las preferencias).

Reglas de implementación:
- Libro: plazo de respuesta de 15 días hábiles; enviar copia de la hoja al correo del consumidor al registrarla; correlativo de hoja; conservar las hojas al menos 2 años; campos de padre/madre/apoderado si es menor de edad.
- Cookies: "Rechazar" con el mismo peso visual que "Aceptar"; sin consentimiento no se carga GA (usar Consent Mode en modo denegado por defecto); guardar la elección en `poqata_consent` (6 meses).

Datos del titular: el dominio es `poqata.com`. Razón social, RUC, domicilio fiscal, correo de privacidad e inscripción del banco de datos ante la ANPD se administran en Payload (marcados "Desde Payload" en Figma). Propuesta: un global `legalInfo` con `businessName`, `ruc`, `fiscalAddress`, `privacyEmail` y `dataBankRegistration`, que alimente el pie, la hoja de reclamación, la Política de privacidad y la copia que se envía por correo.

Plazos de conservación:
- Hojas de reclamación: 2 años desde su registro (art. 12 del Reglamento del Libro de Reclamaciones, D.S. 011-2011-PCM).
- Consultas del formulario: la ley no fija un plazo; exige conservar los datos solo mientras sean necesarios para la finalidad. Se adopta 12 meses desde el último contacto o, si la persona contrata, mientras dure la relación. Es una decisión de negocio, ajustable.
- Google Analytics: configurar la retención de datos en 14 meses (Admin › Recopilación y modificación de datos › Retención de datos); por defecto viene en 2 meses.

Los textos legales deben revisarse con un abogado antes de publicar.

## Detalle de proyecto · Paula Pereda

Sección 08b (2186:1782): escritorio 2186:1783, tablet 2186:2025, móvil 2186:2267. Mismo esquema que Mannucci; "Otro proyecto" apunta a Mannucci. Las capturas de ambos proyectos se rehicieron en alta resolución (ver `design/rediseno-2026/recursos/README.md`).

## Escala real en la web (desde el 28-11-2026)

El Figma actual está dibujado a 1920 px, pero en la web el escritorio escala de forma proporcional al ancho de la ventana: a 1920 px se ve al 74 % del Figma y desde 1557 px hacia abajo queda en 60 %. Tablet y móvil no cambian. El contenedor de 1440 px y los márgenes de 40 px no escalan. El cuerpo de texto nunca baja de ~15,7 px.

| Elemento | Figma | Web a 1920 | Web a 1440 |
| --- | --- | --- | --- |
| Título display | 96 | 71 | 58 |
| Título de página | 80 | 59 | 48 |
| Título de sección | 64 | 47 | 38 |
| Subtítulo | 48 | 36 | 29 |
| Título de tarjeta | 32 | 24 | 21 |
| Cuerpo | 18 | 15,7 | 15,7 |
| Espacio entre secciones | 160 | 118 | 96 |

El hero de Inicio tiene 72 de aire superior (en medidas de diseño) en lugar de 104, para entrar completo en 1920×945.

Reglas para los próximos diseños:
1. Escritorio en frame de 1440 px; revisar también 1366×657 y 1920×945.
2. Escala fluida definida: mínimo y máximo de cada estilo de texto y espaciado.
3. Marcar la primera pantalla en el frame: el hero entra completo.
4. Imágenes con relación de aspecto fija (3:2, 16:10), no alto fijo.
5. Usar los valores reales de la tabla como base, o actualizar el Figma con ellos para que diseño y web coincidan.

## Escritorio 1440 (frame principal desde el 28-11-2026)

Cada página tiene ahora su escritorio en 1440 px con los valores reales de la web (escala 0,6 sobre el diseño anterior, contenedor de 1360 con márgenes de 40, mínimos de texto: cuerpo 16, títulos según la tabla de arriba, imágenes con su relación de aspecto). Incluye dos líneas de "primera pantalla": 1366×657 y el equivalente de 1920×945 (766 px en el frame). Los frames de 1920 se conservan al final de cada sección como "Referencia 1920 (escala anterior)" y en la tabla de IDs de más arriba corresponden a esa referencia.

| Página | Escritorio 1440 |
| --- | --- |
| 01 Inicio | 2190:1976 |
| 02 Servicios | 2190:2291 |
| 03 Desarrollo web | 2190:2456 |
| 04 Sistemas empresariales | 2190:2711 |
| 05 Aplicaciones móviles | 2190:2911 |
| 06 Nosotros | 2190:3111 |
| 07 Proyectos | 2190:3246 |
| 08 Detalle · Mannucci | 2190:3399 |
| 08b Detalle · Paula Pereda | 2190:3647 |
| 09 Artículos | 2190:3895 |
| 10 Detalle de artículo | 2190:4061 |
| 11 Contacto | 2190:4231 |
| 12 404 | 2190:4378 |
| 13 Contenido retirado | 2190:4469 |
| 14 Error temporal | 2190:4560 |
| 16 Libro de Reclamaciones | 2190:4651 |
| 17 Política de privacidad | 2190:4885 |
| 18 Política de cookies | 2190:5127 |

Pendiente de pasar a la escala nueva: 11.4 Estados del formulario, 16.4 Hoja registrada y 19 Aviso de cookies (siguen a escala 1920). Inicio 1920 también ajustado a 72 de aire superior en el hero.

## Tono de los textos

No hay notas aclaratorias. Si un texto necesita una aclaración, el texto o la interfaz está mal planteado y se corrige ahí: se dice lo que Poqata hace y lo que la persona obtiene, en positivo y directo. Nada de "no hacemos X", "sin precios automáticos", "esto no significa que…", avisos de ayuda permanentes bajo los campos ni secciones vacías con "pendiente" o "pronto": si no hay contenido (por ejemplo, resultados de un proyecto), la sección no se muestra. Solo quedan los textos que la ley impone tal cual (leyenda del Indecopi en la hoja de reclamación) y los mensajes de error reales cuando ocurren.

Contacto: mientras el envío en línea no esté activo, el botón dice "Enviar por WhatsApp" y abre WhatsApp con el mensaje armado a partir del formulario, en lugar de mostrar un aviso.
