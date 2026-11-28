import "./step-number.css";
import "./steps.css";

export function Steps({
  items,
  cards = false,
}: {
  items: readonly (readonly [string, string])[];
  cards?: boolean;
}) {
  return (
    <ol className={`steps${cards ? " steps--cards" : ""}`}>
      {items.map(([title, text], i) => (
        <li key={title}>
          <span className="step-number">{String(i + 1).padStart(2, "0")}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}
