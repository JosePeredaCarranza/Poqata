import "./numbered-cards.css";

// Tarjetas con índice (situaciones de servicio, "Cómo trabajamos").
// El índice central va en naranja, como en Figma.
export function NumberedCards({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  return (
    <ol className="numbered-cards" data-reveal>
      {items.map(([title, text], index) => (
        <li key={title} className="numbered-card">
          <span
            className={`numbered-index${index === 1 ? " numbered-index--accent" : ""}`}
            aria-hidden="true"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}
