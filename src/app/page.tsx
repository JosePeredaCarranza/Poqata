import { Action } from "@/components/action";
import { ContactBand } from "@/components/contact-band";
import { HomeHero } from "@/components/home-hero";
import { Process } from "@/components/process";
import { ProjectGrid } from "@/components/project-grid";
import { SectionHeader } from "@/components/section-header";
import { ServiceCard } from "@/components/service-card";
import { home, services, shared, stages } from "@/lib/commercial-content";
import { siteImage } from "@/lib/images";
import { publishedProjects } from "@/lib/projects";
import { publicHome } from "@/lib/public-home";
import { pageMetadata } from "@/lib/site";
import "./inicio.css";

export const metadata = pageMetadata(
  "Software a medida para tu negocio",
  shared.description,
  "/",
);

const cardImages = {
  "desarrollo-web": "servicio-web-tarjeta",
  "sistemas-empresariales": "servicio-sistemas-tarjeta",
  "aplicaciones-moviles": "servicio-apps-tarjeta",
} as const;
const cardAlt = {
  "desarrollo-web": "Ilustración de una persona diseñando un sitio web",
  "sistemas-empresariales": "Ilustración de paneles con datos y reportes de un sistema",
  "aplicaciones-moviles": "Ilustración de una aplicación móvil de pedidos",
} as const;
const tones = ["deep", "orange", "navy"] as const;

export default function HomePage() {
  const editorial = publicHome();
  const projects = publishedProjects().slice(0, 2);
  return (
    <main
      id="contenido"
      className="home"
      data-editorial-revision={editorial.approvalId}
      data-content-sha256={editorial.contentHash}
    >
      <HomeHero support={editorial.content} />

      <section className="container home-services" aria-labelledby="home-services-title">
        <SectionHeader
          id="home-services-title"
          title={home.services.title}
          text={home.services.text}
        />
        <div className="home-service-cards">
          {services.map((service, index) => (
            <ServiceCard
              key={service.key}
              href={`/servicios/${service.slug}/`}
              title={service.name}
              description={service.card}
              tone={tones[index]}
              image={siteImage(
                cardImages[service.key],
                cardAlt[service.key],
                "(max-width: 1199px) 90vw, 400px",
              )}
            />
          ))}
        </div>
      </section>

      <section className="section section--dark" aria-labelledby="home-method-title">
        <div className="container home-method">
          <SectionHeader
            id="home-method-title"
            title={home.method.title}
            text={home.method.text}
            action={<Action variant="on-dark">{home.method.action}</Action>}
          />
          <Process
            steps={shared.process.map(([title, text], index) => ({
              title,
              text,
              focus: stages[index],
            }))}
          />
        </div>
      </section>

      {projects.length > 0 && (
        <section className="section container home-projects" aria-labelledby="home-projects-title">
          <SectionHeader
            id="home-projects-title"
            title={home.projects.title}
            action={
              <Action href="/proyectos/" variant="secondary">
                {home.projects.action}
              </Action>
            }
          />
          <ProjectGrid projects={projects} />
        </section>
      )}

      <ContactBand />
    </main>
  );
}
