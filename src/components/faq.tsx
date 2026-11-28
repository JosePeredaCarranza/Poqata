import "./faq.css";

// Preguntas frecuentes · Figma 2134:1135. <details> nativo: funciona sin JS y
// con teclado; en Figma se muestran abiertas, así que inician abiertas.
export function Faq({
  title,
  intro,
  items,
}: {
  title: string;
  intro?: string;
  items: readonly (readonly [string, string])[];
}) {
  if (!items.length) return null;
  return (
    <section className="faq section container" aria-labelledby="faq-titulo">
      <div className="faq-heading">
        <h2 id="faq-titulo">{title}</h2>
        {intro && <p className="lead">{intro}</p>}
      </div>
      <div className="faq-list">
        {items.map(([question, answer]) => (
          <details key={question} className="faq-item" open>
            <summary>
              <h3>{question}</h3>
              <span className="faq-icon" aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
