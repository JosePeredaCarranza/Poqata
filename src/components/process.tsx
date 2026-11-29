import type { CSSProperties } from "react";
import "./process.css";

export type ProcessStep = {
  title: string;
  text: string;
  focus?: readonly [string, string];
};

// Método sobre fondo marino · Figma 2115:809. La línea de avance une los nodos
// de 01 a 03 en escritorio; en tablet y móvil solo quedan las tarjetas.
export function Process({ steps }: { steps: readonly ProcessStep[] }) {
  return (
    <div className="process" data-reveal>
      <div className="process-track" aria-hidden="true">
        <span className="process-line" />
        <span className="process-progress" />
        {steps.map((step, index) => (
          <span
            key={step.title}
            className={`process-node${index === 0 ? " process-node--active" : ""}`}
            style={{ "--i": index } as CSSProperties}
          />
        ))}
      </div>
      <ol className="process-steps">
        {steps.map((step, index) => (
          <li key={step.title} className="process-step">
            <span className="process-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
            {step.focus && (
              <div className="process-focus">
                <p className="process-focus-label">
                  Enfoque <span>{step.focus[0]}</span>
                </p>
                <p>{step.focus[1]}</p>
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
