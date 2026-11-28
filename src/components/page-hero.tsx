import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";
import "./page-hero.css";

// Encabezado de página · migas, título y bajada; acciones y visual opcionales
// (Figma 2130:1020 Servicios, 2134:1005 página de servicio).
export function PageHero({
  name,
  parent,
  title,
  intro,
  actions,
  visual,
  className = "",
  editorialField,
  split = false,
}: {
  name: string;
  parent?: { label: string; href: string };
  title: string;
  intro?: string;
  actions?: ReactNode;
  visual?: ReactNode;
  className?: string;
  editorialField?: string;
  split?: boolean;
}) {
  return (
    <section
      className={`page-hero container${visual ? " page-hero--visual" : ""}${split ? " page-hero--split" : ""} ${className}`}
    >
      <Breadcrumbs items={[...(parent ? [parent] : []), { label: name }]} />
      <div className="page-hero-row">
        <div className="page-hero-text">
          <h1>{title}</h1>
          {intro && (
            <p className="page-hero-intro" data-editorial-field={editorialField}>
              {intro}
            </p>
          )}
          {actions && <div className="page-hero-actions">{actions}</div>}
        </div>
        {visual && <div className="page-hero-visual">{visual}</div>}
      </div>
    </section>
  );
}
