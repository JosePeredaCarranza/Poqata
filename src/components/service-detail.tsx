import { shared, services } from "@/lib/commercial-content";
import { PageHero } from "./page-hero";
import { SectionTitle } from "./section-title";
import { Steps } from "./steps";
import { ContactBand } from "./contact-band";
import "./service-detail.css";

export function ServiceDetail({
  service,
}: {
  service: Omit<(typeof services)[number], "intro"> & { intro: string };
}) {
  return (
    <main id="contenido" className="container service-detail">
      <PageHero
        label="UN SERVICIO DE POQATA"
        title={service.name}
        name={service.name}
        intro={service.intro}
        parent={{ label: "Servicios", href: "/servicios/" }}
        className="service-hero"
      />
      <section className="evaluation panel">
        <p className="label">QUÉ EVALUAMOS</p>
        <h2>{service.evaluation}</h2>
        <p>{service.summary}</p>
      </section>
      <section className="commercial-section">
        <SectionTitle
          label="01 / NECESIDADES Y POSIBILIDADES"
          title="Situaciones que podemos evaluar"
        />
        <div className="example-grid">
          {service.examples.map(([title, text]) => (
            <article className="panel" key={title}>
              <p className="label">EJEMPLO ORIENTATIVO</p>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="commercial-section">
        <SectionTitle
          label="02 / DEFINICIÓN DEL ALCANCE"
          title="No hay paquetes idénticos para todos los casos"
        />
        <Steps items={shared.scope} />
      </section>
      <section className="commercial-section">
        <SectionTitle
          label="03 / PREGUNTAS FRECUENTES"
          title="Dudas antes de comenzar"
        />
        <dl className="questions">
          {service.questions.map(([q, a]) => (
            <div key={q}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
      </section>
      <ContactBand />
    </main>
  );
}
