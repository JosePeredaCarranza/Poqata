import { Action } from "@/components/action";
import { ContactBand } from "@/components/contact-band";
import { Media } from "@/components/media";
import { PageHero } from "@/components/page-hero";
import { services, servicesPage } from "@/lib/commercial-content";
import { siteImage } from "@/lib/images";
import { publishedPage } from "@/lib/published-content";
import { pageMetadata } from "@/lib/site";
import "./servicios.css";

export const metadata = pageMetadata(
  "Servicios",
  "Tres tipos de soluciones digitales: desarrollo web, sistemas empresariales personalizados y aplicaciones móviles.",
  "/servicios/",
);

const visuals = {
  "desarrollo-web": ["servicio-web-tarjeta", "Ilustración de una persona diseñando un sitio web"],
  "sistemas-empresariales": ["servicio-sistemas-tarjeta", "Ilustración de paneles con datos y reportes de un sistema"],
  "aplicaciones-moviles": ["servicio-apps-tarjeta", "Ilustración de una aplicación móvil de pedidos"],
} as const;
const tones = ["deep", "orange", "navy"] as const;

export default function ServicesPage() {
  const { closing } = servicesPage;
  return (
    <main id="contenido" className="services-page">
      <PageHero
        name="Servicios"
        title={servicesPage.title}
        intro={publishedPage("servicios", servicesPage.intro)}
        editorialField="overview"
      />
      <div className="container service-rows">
        {services.map((service, index) => {
          const [image, alt] = visuals[service.key];
          return (
            <section
              key={service.key}
              className={`service-row${index % 2 ? " service-row--reverse" : ""}`}
              data-reveal
              aria-labelledby={`servicio-${service.slug}`}
            >
              <div className={`service-row-visual service-row-visual--${tones[index]}`}>
                <Media image={siteImage(image, alt, "(max-width: 1199px) 90vw, 640px")} />
              </div>
              <div className="service-row-content">
                <span className="service-row-number" aria-hidden="true">
                  {service.number}
                </span>
                <h2 id={`servicio-${service.slug}`} className="t-subtitle">
                  {service.name}
                </h2>
                <dl className="service-row-facts">
                  <div>
                    <dt>{servicesPage.when}</dt>
                    <dd>{service.when}</dd>
                  </div>
                  <div>
                    <dt>{servicesPage.possibilities}</dt>
                    <dd>{service.possibilities}</dd>
                  </div>
                </dl>
                <Action href={`/servicios/${service.slug}/`} variant="secondary">
                  {servicesPage.action}
                  <span className="visually-hidden">: {service.name}</span>
                </Action>
              </div>
            </section>
          );
        })}
      </div>
      <ContactBand
        before={closing.before}
        highlight={closing.highlight}
        text={closing.text}
        whatsapp={false}
      />
    </main>
  );
}
