import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";
import { LegalToc } from "./legal-toc";
import "./legal-document.css";

// Documento legal · Figma 2172:1287 (privacidad) y 2173:1293 (cookies):
// encabezado con datos del documento, índice lateral y secciones numeradas.
export function LegalDocument({
  name,
  intro,
  chips,
  sections,
  children,
}: {
  name: string;
  intro: string;
  chips: string[];
  sections: { id: string; title: string }[];
  children: ReactNode;
}) {
  return (
    <main id="contenido" className="container legal-page">
      <Breadcrumbs items={[{ label: name }]} />
      <header className="legal-head">
        <h1>{name}</h1>
        <p>{intro}</p>
        <ul className="legal-chips" aria-label="Datos del documento">
          {chips.map((chip) => (
            <li key={chip}>{chip}</li>
          ))}
        </ul>
      </header>
      <div className="legal-row">
        <LegalToc sections={sections} />
        <div className="legal-content">{children}</div>
      </div>
    </main>
  );
}

export function LegalSection({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="legal-section" aria-labelledby={`${id}-titulo`}>
      <h2 id={`${id}-titulo`}>
        {number}. {title}
      </h2>
      {children}
    </section>
  );
}

export const pendingValue = "Pendiente de registro";

export function LegalFacts({
  rows,
}: {
  rows: readonly (readonly [string, ReactNode | undefined])[];
}) {
  return (
    <dl className="legal-facts">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {value || (
              <span className="legal-chip legal-chip--pending">
                {pendingValue}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function LegalList({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  return (
    <ul className="legal-list">
      {items.map(([term, text]) => (
        <li key={term}>
          <strong>{term}</strong> {text}
        </li>
      ))}
    </ul>
  );
}

export function LegalNote({ children }: { children: ReactNode }) {
  return <p className="legal-note">{children}</p>;
}

export function LegalChip({
  tone,
  children,
}: {
  tone: "accent" | "neutral";
  children: ReactNode;
}) {
  return <span className={`legal-chip legal-chip--${tone}`}>{children}</span>;
}

export function LegalTable({
  caption,
  headers,
  rows,
  columns,
}: {
  caption: string;
  headers: string[];
  rows: ReactNode[][];
  columns: string;
}) {
  return (
    <div className="legal-table-wrap">
      <table
        className="legal-table"
        style={{ ["--columns" as string]: columns }}
      >
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex} data-label={headers[cellIndex]}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
