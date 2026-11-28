import { pageMetadata } from "@/lib/site";
import { publicHome } from "@/lib/public-home";
import { HomeHero } from "@/components/home-hero";
import { Arrow } from "@/components/arrow";
import { ContactBand } from "@/components/contact-band";
import { SectionTitle } from "@/components/section-title";
import { Steps } from "@/components/steps";
import { TextLink } from "@/components/text-link";
import { services, shared } from "@/lib/commercial-content";
import Link from "next/link";
import "./inicio.css";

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
      <HomeHero support={editorial.content} />
      <div className="container">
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
