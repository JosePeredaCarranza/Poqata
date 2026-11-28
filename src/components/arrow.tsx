import "./arrow.css";

// Icono "icono/flecha" de Figma (botón 18, tarjetas 20–24). El trazo escala con
// el tamaño y usa currentColor.
export function Arrow({ size = 18 }: { size?: number }) {
  return (
    <svg
      className="arrow"
      width={size}
      height={size}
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
