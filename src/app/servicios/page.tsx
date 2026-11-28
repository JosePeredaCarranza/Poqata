import { ContactBand } from "@/components/contact-band";
import { PageHero } from "@/components/page-hero";
import { TextLink } from "@/components/text-link";
import { services } from "@/lib/commercial-content";
import { pageMetadata } from "@/lib/site";
import { publishedPage } from "@/lib/published-content";
import "@/components/step-number.css";
import "./servicios.css";

export const metadata = pageMetadata(
  "Servicios",
  "Tres tipos de soluciones digitales: desarrollo web, sistemas empresariales personalizados y aplicaciones móviles.",
  "/servicios/",
);
export default function ServicesPage() {
  return (
    <main id="contenido" className="container services-page">
      <PageHero
        name="Servicios"
        label="SERVICIOS"
        title="Tres tipos de soluciones digitales."
        intro={publishedPage(
          "servicios",
          "Explora qué puede resolver cada tipo de desarrollo. El alcance se define en conversación, no mediante paquetes cerrados.",
        )}
      />
      <div className="service-panels">
        {services.map((service) => (
          <section key={service.key} className="panel service-panel">
            <header>
              <span className="step-number">{service.number}</span>
              <h2>{service.name}</h2>
            </header>
            <div className="service-columns">
              <div>
                <p className="label">CUÁNDO CONSIDERARLO</p>
                <p>{service.when}</p>
              </div>
              <div>
                <p className="label">POSIBILIDADES</p>
                <p>{service.possibilities}</p>
              </div>
            </div>
            <TextLink href={`/servicios/${service.slug}/`}>
              Explorar este servicio
            </TextLink>
          </section>
        ))}
      </div>
      <ContactBand
        title="¿No sabes cuál corresponde?"
        text="Puedes describir el problema sin elegir una tecnología."
      />
    </main>
  );
}
