---
name: Poqata
description: Rediseño 2026 · claro, cálido y directo, con ilustraciones 3D de marca y un momento de movimiento por página.
colors:
  navy: "#101d32"
  navy-deep: "#0a2242"
  orange: "#c65c38"
  orange-hover: "#b04f2e"
  orange-strong: "#bf5630"
  orange-text: "#a64c2c"
  peach: "#faab90"
  paper: "#f6f8fa"
  panel: "#e9edf2"
  white: "#ffffff"
  error: "#b03a2e"
  success: "#2e7d5a"
typography:
  family: "Geist (variable, alojada localmente)"
  display: { desktop: 96, tablet: 64, mobile: 42, weight: 600, tracking: "-3.5%", lineHeight: 1 }
  page: { desktop: 80, tablet: 56, mobile: 32, weight: 600, tracking: "-3.5%" }
  section: { desktop: 64, tablet: 46, mobile: 32, weight: 600, tracking: "-3%" }
  subtitle: { desktop: 48, tablet: 38, mobile: 30, weight: 600, tracking: "-2.5%" }
  card: { desktop: 32, tablet: 28, mobile: 24, weight: 600, tracking: "-2%" }
  body: { size: "18–22", weight: 400, lineHeight: 1.5 }
layout:
  container: 1440
  gutters: { desktop: 40, tablet: 40, mobile: 20 }
  breakpoints: { tablet: "≤1199", mobile: "≤699" }
  sectionY: { desktop: 160, tablet: 116, mobile: 88 }
rounded:
  pill: 999
  block: 32
  card: 24
  field: 16
  icon: 14
motion:
  easeOut: "cubic-bezier(0.23, 1, 0.32, 1)"
  easeInOut: "cubic-bezier(0.77, 0, 0.175, 1)"
  drawer: "cubic-bezier(0.32, 0.72, 0, 1)"
  press: "160ms · scale(0.97)"
  hover: "150ms, solo (hover: hover) and (pointer: fine)"
  enter: "300–500ms"
---

# Design System: Poqata · Rediseño 2026

## Fuente de verdad

Figma `8gkf3mtsNehFI6mpu5FZck`, página "H2 · 03 Sitio comercial · Escritorio 1920 (trabajo)". La guía `2158:1208` resume el sistema y la sección "Componentes · Rediseño" (`2144:2538`) define botón y tarjetas con sus estados. El traspaso está en `docs/rediseno-2026.md` y el movimiento en `docs/animaciones.md`. Este documento registra cómo quedó implementado en `src/`; no propone una identidad alternativa.

## Color

Los tokens viven en `src/app/globals.css` (`:root`).

- **Marino** `#101D32`: texto, encabezado, pie y secciones oscuras (Método, Alcance).
- **Marino profundo** `#0A2242`: tarjetas oscuras, cierre y bloques destacados.
- **Naranja** `#C65C38`: superficies grandes de marca (mosaico, paneles de ilustración, línea del método). Hover y presionado `#B04F2E`.
- **Durazno** `#FAAB90`: acentos sobre oscuro (números del método, píldora del cierre, etiquetas del pie).
- **Fondo** `#F6F8FA`, **panel** `#E9EDF2` (marcos de capturas) y **blanco** (tarjetas y formularios).
- **Error** `#B03A2E` y **éxito** `#2E7D5A`, solo en formularios.

**Variantes AA (WCAG 2.2).** El naranja de marca da 4,2:1 con texto blanco, así que:

- `--orange-strong` `#BF5630` (4,6:1 con blanco) se usa en el fondo de los botones primarios, la tarjeta de servicio naranja y los índices de acento.
- `--orange-text` `#A64C2C` (≥ 4,7:1 sobre blanco y durazno) se usa en todo el texto naranja chico.
- El texto gris chico no baja del 66 % de marino.

## Tipografía

Geist variable (`src/assets/fonts/Geist-Variable.woff2`, OFL) con `next/font/local`. Los títulos van en SemiBold con seguimiento negativo: −3,5 % en display y página, −3 % en sección, −2,5 % en subtítulo y −2 % en tarjeta. El cuerpo va en Regular, 18–22 px, con interlineado 1,5. La escala tiene tres saltos (escritorio, tablet ≤ 1199 px, móvil ≤ 699 px), expuestos como `--fs-*` y como clases `.t-display`, `.t-page`, `.t-section`, `.t-subtitle` y `.t-card`.

No se usan etiquetas encima de los títulos. Las únicas excepciones son las de Figma: "Qué evaluamos", "Nuestro enfoque" y los rótulos numerados del caso de proyecto.

## Retícula y espaciado

- Contenedor de 1440 px (`.container`) con márgenes de 40 px, que pasan a 20 px en móvil. A 1920 px quedan 240 px por lado, como en Figma.
- Secciones con padding vertical de 160 / 116 / 88 px (`.section`).
- Columnas con separación de 24 px: dos o tres en escritorio, una en tablet (salvo filas de dos donde caben) y una en móvil, con botones a todo el ancho.
- **Escala de escritorio:** Figma está a 1920 px. Desde 1200 px, las medidas se escriben como `calc(N * var(--sc))`, con `--sc: clamp(0.6px, 100vw / 2200, 1px)`. El sitio es un escalado proporcional de Figma, algo más compacto por decisión de producto (la medida de Figma se veía grande en pantallas reales): 87 % a 1920 px, 70 % a 1536 px y 62 % a 1366 px.
  - El contenedor (1440 px) y los márgenes no escalan.
  - El texto tiene pisos legibles con `max()`: el cuerpo nunca baja de 15,6 px y los títulos de su versión tablet.
  - Por debajo de 1200 px, `--sc` vale `1px`, así que tablet y móvil conservan sus valores propios.
  - Cualquier medida nueva de escritorio debe usar `calc(N * var(--sc))`.
- Probado a 1920, 1536, 1440, 1366, 1280, 1200, 834, 390 y 360 px, sin desbordes.

## Forma y profundidad

- Radios: botones y píldoras 999, bloques grandes 32 (el cierre usa 40), tarjetas 24, campos 14–16, íconos 14.
- Bordes de 1 px en marino al 8–16 %.
- Sombras solo en elementos flotantes (capturas, aviso de cookies, diálogos, etiquetas del mosaico).

## Imágenes

- **Ilustraciones 3D en la paleta de marca:** originales en `design/rediseno-2026/recursos/`. `npm run images:build` las exporta a AVIF y WebP (480/800/1200) en `public/images/rediseno/` y escribe `src/lib/image-manifest.json`. `siteImage()` arma `srcset`/`sizes`.
- **Capturas de proyectos:** se cargan como medios aprobados en Payload, nunca en `public/`.
- **Carga:** todas pasan por `Media`, con skeleton (brillo suave en el marco) mientras cargan, pulso de opacidad con movimiento reducido y marco liso si fallan.
- **Regla:** nunca fotos de personas como si fueran el equipo.

## Componentes

| Componente | Archivo | Notas |
| --- | --- | --- |
| Botón | `action.tsx` | Primario, Secundario, Sobre oscuro; `scale(0.97)` al presionar; `WhatsAppAction` solo con número configurado. |
| Encabezado y menú | `site-header.tsx` | Menú desde 1200 px; panel desde arriba, foco atrapado, Escape y retorno al botón. |
| Pie | `site-footer.tsx` | Sitio, Contacto, Libro de Reclamaciones y fila legal con titular desde `legalInfo`. |
| Encabezado de página | `page-hero.tsx` | Variantes con visual (servicio) y dividida (Nosotros, Proyectos, Artículos). |
| Encabezado de sección | `section-header.tsx` | Título de 760 px y bajada o acción a la derecha. |
| Tarjetas | `service-card`, `project-card`, `article-card`, `numbered-cards` | Enlace extendido; hover: flecha 2 px en diagonal, la captura sube 6 px. |
| Método o alcance | `process.tsx` | Línea de avance con nodos; en tablet y móvil solo tarjetas. |
| Preguntas frecuentes | `faq.tsx` | `<details>` nativo, altura animada, + que gira a −. |
| Cierre | `contact-band.tsx` | Palabra destacada en píldora; bajada y WhatsApp opcionales. |
| Formulario | `contact-form.tsx` | Estados vacío, validación, enviando, aceptado y error; consentimiento obligatorio. |
| Libro de Reclamaciones | `complaint-form.tsx` | Cuatro grupos, menor de edad, recibo de la hoja registrada. |
| Documento legal | `legal-document.tsx` | Índice lateral con la sección activa; tablas que se apilan en móvil. |
| Cookies | `cookie-consent.tsx` | Aviso y preferencias; Rechazar con el mismo peso que Aceptar. |

## Movimiento

- Un momento protagonista por página: el mosaico del hero entra escalonado con etiquetas que rebotan levemente; la línea del método se llena de 01 a 03; las filas de Servicios revelan su ilustración; la ilustración del servicio flota; las situaciones entran escalonadas; los estados tienen una entrada única.
- Solo `transform`, `opacity` y `clip-path`.
- Las entradas al hacer scroll dependen de `html.motion` (`motion.tsx`), que solo existe con JS y sin "reducir movimiento": el contenido siempre es visible por defecto.
- Con `prefers-reduced-motion` no hay animaciones ni desplazamientos; solo fundidos de opacidad y color de 150 ms.

## Accesibilidad

WCAG 2.2 AA. axe-core (A/AA 2.0–2.2 y buenas prácticas) sin violaciones en 15 rutas a 1440 y 390 px.

- Un solo `h1` por página.
- Enlace para saltar al contenido y foco visible naranja de 3 px.
- El orden de tabulación sigue el visual.
- Los formularios tienen etiquetas persistentes, foco al primer error y resumen con `aria-live`, y conservan el contenido si hay un error.
- Los diálogos usan `<dialog>` modal.

## Contenido

- Textos reales de Figma.
- "Ejemplo", "Borrador" y "Desde Payload" son marcadores de diseño y no se publican; `site:test` falla si aparecen.
- Las secciones sin datos no se muestran (proyectos de un servicio, filtro con un solo servicio); los artículos vacíos muestran "Próximamente más artículos".
- No se inventan cifras, clientes ni testimonios.

## Sí y no

- Sí: usar los tokens y componentes existentes; mantener el logo oficial.
- Sí: usar `--orange-text` para texto naranja chico y `--orange-strong` para fondos con texto blanco.
- No: `transition: all`, hover sin `(hover: hover)`, contenido oculto que dependa del JS.
- No: simular envíos o registros mientras el servicio de entrega no exista.
