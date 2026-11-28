import type { ReactNode } from "react";
import "./tag.css";

// Píldora de etiqueta (servicio, industria, tema).
export function Tag({ children }: { children: ReactNode }) {
  return <span className="tag">{children}</span>;
}

export function TagList({ items }: { items: (string | undefined)[] }) {
  const tags = items.filter(Boolean) as string[];
  if (!tags.length) return null;
  return (
    <ul className="tag-list" aria-label="Etiquetas">
      {tags.map((tag) => (
        <li key={tag}>
          <Tag>{tag}</Tag>
        </li>
      ))}
    </ul>
  );
}
