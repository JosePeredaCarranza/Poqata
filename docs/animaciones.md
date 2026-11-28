# Poqata · Plan de animaciones para el desarrollo

Pendiente para la implementación en `src/` (Next.js). Criterios: Emil Kowalski + Impeccable. Un momento protagonista por página, no efectos sueltos en todas partes.

## Reglas generales
- Solo `transform` y `opacity` (más `clip-path` o `filter` cuando aporte). Nunca `transition: all`.
- Curvas: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` para entradas; `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` para movimiento en pantalla. Nada de `ease-in`.
- Duraciones: botones 120–160 ms, hover 150–200 ms, entradas de sección 300–500 ms.
- Botones y tarjetas: `:active { transform: scale(0.97) }`. Hover solo con `@media (hover: hover) and (pointer: fine)`.
- `prefers-reduced-motion`: sin desplazamientos; solo fundidos cortos.
- El contenido es visible por defecto; la animación nunca lo oculta si falla el JS.

## Por página
- **Inicio (hero):** el mosaico entra escalonado (40–80 ms entre piezas, no uniforme) desde `translateY(16px)` + opacidad. Las tarjetas Necesidad / Criterios / Posibilidades aparecen después, con un leve rebote (spring, bounce 0.15). La píldora con flecha del titular hace un pequeño desplazamiento diagonal al pasar el mouse.
- **Inicio (método):** la línea naranja de avance se llena de 01 a 03 al entrar en pantalla (600 ms, ease-out); los nodos se encienden al pasar la línea.
- **Servicios:** cada fila de servicio revela su ilustración con `clip-path: inset(0 0 100% 0) → inset(0)` al entrar en pantalla.
- **Páginas de servicio:** la ilustración del encabezado flota suavemente (translateY ±6px, 6 s, solo decorativo); las situaciones entran escalonadas.
- **Proyectos:** al pasar el mouse, la captura sube 6 px dentro de su marco y la flecha de "Ver caso" se mueve 2 px en diagonal. Los filtros cambian con transición de color de 150 ms y un indicador que se desliza entre opciones.
- **Preguntas frecuentes:** acordeón con altura animada + fundido del texto (200 ms ease-out); el ícono gira de + a –.
- **Contacto:** foco de campos con borde y halo suave (150 ms); el botón "Enviar consulta" muestra estado de carga y éxito sin saltos de tamaño.
- **Menú móvil:** se abre como panel desde arriba (300 ms, ease del drawer `cubic-bezier(0.32, 0.72, 0, 1)`); enlaces escalonados 30 ms.
- **Estados (404, retirado, error):** ilustración con una entrada única al cargar; nada más.
