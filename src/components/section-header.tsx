import type { ReactNode } from "react";
import "./section-header.css";

// Encabezado de sección del rediseño: título (760) a la izquierda y bajada o
// acción a la derecha, alineados abajo. Sin etiquetas sobre el título.
export function SectionHeader({
  id,
  title,
  text,
  action,
  size = "section",
}: {
  id?: string;
  title: string;
  text?: string;
  action?: ReactNode;
  size?: "section" | "subtitle";
}) {
  return (
    <div className="section-header">
      <h2 id={id} className={size === "subtitle" ? "t-subtitle" : undefined}>
        {title}
      </h2>
      {(text || action) && (
        <div className="section-header-aside">
          {text && <p>{text}</p>}
          {action}
        </div>
      )}
    </div>
  );
}
