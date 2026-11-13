import { pageMetadata } from "@/lib/site";
import { publicHome } from "@/lib/public-home";
import {
  Action,
  Arrow,
  ContactBand,
  SectionTitle,
  Steps,
  TextLink,
} from "@/components/commercial";
import { services, shared } from "@/lib/commercial-content";
import Link from "next/link";

export const metadata = pageMetadata(
  "Software a medida para tu negocio",
  shared.description,
  "/",
);

export default function HomePage() {
  const editorial = publicHome();
  return (
    <main
      id="contenido"
      className="home"
      data-editorial-revision={editorial.approvalId}
      data-content-sha256={editorial.contentHash}
    >
      <div className="container">
        <section className="home-hero">
          <div className="home-hero-copy">
            <p className="label">
              <span className="desktop-label">DESARROLLO DE </span>SOFTWARE A
              MEDIDA
            </p>
            <h1>
              Software a medida
              <br />
              para necesidades
              <br />
              de tu negocio.
            </h1>
            <p
              className="lead hero-support"
              data-editorial-field="hero_support"
            >
              {editorial.content}
            </p>
            <Action />
            <p className="hero-hint">
              No necesitas tener una especificación técnica.
            </p>
          </div>
          <aside
            className="editorial-diagram panel"
            aria-label="De la necesidad a una solución"
          >
            <p className="label">
              <span className="diagram-desktop">
                DE LA NECESIDAD A UNA SOLUCIÓN
              </span>
              <span className="diagram-mobile">DE LA NECESIDAD AL ALCANCE</span>
            </p>
            <h2>
              Antes de elegir tecnología,
              <br />
              hay preguntas que resolver.
            </h2>
            <ol>
              {[
                ["Necesidad", "¿Qué necesita funcionar mejor?"],
                ["Criterios", "Personas, información y contexto"],
                ["Posibilidades", "Evaluar una solución a medida"],
              ].map(([title, text], i) => (
                <li key={title}>
                  <span className="diagram-number">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <small>
              Esquema orientativo. No representa un proyecto publicado.
            </small>
          </aside>
        </section>
        <section className="home-services">
          <SectionTitle
            label="01 / SERVICIOS"
            title="Tres caminos para necesidades diferentes"
          />
          <div className="service-rows">
            {services.map((service) => (
              <Link key={service.key} href={`/servicios/${service.slug}/`}>
                <span className="step-number">{service.number}</span>
                <h3>{service.name}</h3>
                <p>{service.short}</p>
                <Arrow />
              </Link>
            ))}
          </div>
        </section>
        <section className="home-process">
          <SectionTitle
            label="02 / CÓMO EMPEZAMOS"
            title="De una conversación a un alcance concreto"
          />
          <Steps items={shared.process} />
        </section>
        <section className="home-projects">
          <SectionTitle
            label="03 / PROYECTOS"
            title="Conoce el espacio de proyectos"
          />
          <div>
            <p>
              Consulta Proyectos para conocer el material publicado y su
              contexto.
            </p>
            <TextLink href="/proyectos/">Ir a Proyectos</TextLink>
          </div>
        </section>
      </div>
      <div className="home-mobile-contact">
        <div className="container">
          <ContactBand
            title="¿Tienes una necesidad que quieres resolver?"
            text="No necesitas tener definida la solución técnica."
            actionLabel={shared.cta}
          />
        </div>
      </div>
    </main>
  );
}
