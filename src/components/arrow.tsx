import "./arrow.css";

// Icono "icono/flecha" del componente R / Botón (Figma 2114:794).
// El trazo usa currentColor para servir a las tres variantes.
export function Arrow() {
  return (
    <svg
      className="arrow"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5.25 12.75L12.75 5.25M12.75 12V5.25H6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
