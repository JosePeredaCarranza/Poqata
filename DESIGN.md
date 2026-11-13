---
name: Poqata
description: Editorial clara con interacción puntual, según Hito 2 aprobado.
colors:
  ink: "#101d32"
  paper: "#f6f8fa"
  body: "#24364a"
  muted: "#4d6273"
  terracotta: "#a94424"
  line: "#dce3e7"
  white: "#ffffff"
typography:
  display:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "60px"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  control: "5px"
  panel: "12px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "17px 20px"
---

# Design System: Poqata

## Overview

La autoridad visual es el sistema A y las pantallas maestras Hito 2 del archivo Figma indicado en `docs/public-website.md`. Este documento registra la implementación; no establece una identidad alternativa. Las filas de servicios, el diagrama editorial y la tipografía ordenan el contenido sin efectos decorativos.

## Colors

Terracota identifica enlaces, indicadores y foco; azul oscuro lleva titulares, botones y superficies de cierre. El fondo claro, el blanco y las reglas suaves separan las secciones.

## Typography

DM Sans variable, alojada localmente. Titulares de escritorio de 54–60 px, secciones de 36 px y cuerpo de 17–23 px. En móvil, titulares de 30–38 px y secciones de 24–26 px. Las etiquetas presentes en los maestros se conservan por fidelidad a la fuente aprobada.

## Layout

Contenedor máximo de 1440 px y márgenes fluidos de aproximadamente 5.2%. La navegación cambia a menú por debajo de 1000 px; la composición pasa a una columna por debajo de 700 px. Las alturas dependen del contenido. Se conserva el mismo texto editorial entre dispositivos.

## Elevation & Depth

Superficies planas con bordes o contraste tonal; no hay sombras decorativas.

## Shapes

Botones de esquinas discretas, paneles de esquinas redondeadas y líneas editoriales de un píxel. El logotipo conserva su proporción oficial.

## Components

Botones azules y variantes blancas sobre fondos oscuros; enlaces terracota con flecha. El foco usa contorno visible. El menú es un panel de navegación desplegable con Escape y devolución de foco. Los campos presentan error asociado y conservan el texto ante fallos. `prefers-reduced-motion` elimina transiciones.

## Do's and Don'ts

- Do preservar las pantallas maestras y los recursos oficiales.
- Do mantener los estados vacíos cuando no exista contenido real.
- Don't inventar clientes, cifras, proyectos ni entregas de formulario.
- Don't sustituir el logo por imágenes generadas o reconstrucciones.
