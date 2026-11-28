import { serviceDetail, services } from "@/lib/commercial-content";
import { siteImage } from "@/lib/images";
import { projectsForService } from "@/lib/projects";
import { whatsappUrl } from "@/lib/site";
import { Action, WhatsAppAction } from "./action";
import { ContactBand } from "./contact-band";
import { Faq } from "./faq";
import { Media } from "./media";
import { PageHero } from "./page-hero";
import { Process } from "./process";
import { ProjectGrid } from "./project-grid";
import { SectionHeader } from "./section-header";
import "./service-detail.css";

type Service = Omit<(typeof services)[number], "intro"> & { intro: string };

// Página de servicio · Figma 2134:977 (web), 2134:1194 (sistemas), 2134:1400
// (apps). "Proyectos de este servicio" solo aparece si hay proyectos publicados.
export function ServiceDetail({ service }: { service: Service }) {
  const projects = projectsForService(service.slug);
  const [image, alt] = service.heroImage;
  return (
    <main id="contenido" className="service-detail">
      <PageHero
        name={service.name}
        parent={{ label: "Servicios", href: "/servicios/" }}
        title={service.name}
        intro={service.intro}
        editorialField="intro"
        actions={
          <>
            <Action>{serviceDetail.heroAction}</Action>
            <WhatsAppAction url={whatsappUrl} variant="secondary" />
          </>
        }
        visual={
          <div className={`service-visual service-visual--${service.tone}`}>
            <Media
              image={siteImage(image, alt, "(max-width: 1199px) 90vw, 640px")}
              priority
            />
          </div>
        }
      />

      <section
        className="container service-evaluation-wrap"
        aria-labelledby="evaluacion"
      >
        <div className="service-evaluation">
          <div className="service-evaluation-title">
            <p>{serviceDetail.evaluationLabel}</p>
            <h2 id="evaluacion" className="t-subtitle">
              {service.evaluation}
            </h2>
          </div>
          <p className="service-evaluation-text">{service.summary}</p>
        </div>
      </section>

      <section
        className="container service-situations"
        aria-labelledby="situaciones"
      >
        <div className="section-header">
          <h2 id="situaciones">{serviceDetail.situationsTitle}</h2>
          <p className="service-note">{serviceDetail.situationsNote}</p>
        </div>
        <ol className="situation-cards">
          {service.examples.map(([title, text], index) => (
            <li key={title} className="situation-card">
              <span
                className={`situation-index${index === 1 ? " situation-index--accent" : ""}`}
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section section--dark" aria-labelledby="alcance">
        <div className="container service-scope">
          <SectionHeader
            id="alcance"
            title={service.scope.title}
            text={service.scope.text}
            action={<Action variant="on-dark">{service.scope.action}</Action>}
          />
          <Process
            steps={service.scope.steps.map(([title, text]) => ({
              title,
              text,
            }))}
          />
        </div>
      </section>

      {projects.length > 0 && (
        <section
          className="section container service-projects"
          aria-labelledby="proyectos-servicio"
        >
          <SectionHeader
            id="proyectos-servicio"
            title={serviceDetail.projectsTitle}
            action={
              <Action href="/proyectos/" variant="secondary">
                {serviceDetail.projectsAction}
              </Action>
            }
          />
          <ProjectGrid projects={projects} />
        </section>
      )}

      <Faq
        title={serviceDetail.faqTitle}
        intro={serviceDetail.faqIntro}
        items={service.questions}
      />

      <ContactBand text={serviceDetail.closingText} />
    </main>
  );
}
