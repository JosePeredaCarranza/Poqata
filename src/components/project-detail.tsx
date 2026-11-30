import { projectDetail } from "@/lib/commercial-content";
import { publishedProjects, serviceName } from "@/lib/projects";
import type { Project } from "@/lib/publications";
import { Action, buttonClass } from "./action";
import { Arrow } from "./arrow";
import { Breadcrumbs } from "./breadcrumbs";
import { ContactBand } from "./contact-band";
import { Media } from "./media";
import { ProjectGrid } from "./project-grid";
import { PublicRichTextView } from "./public-rich-text";
import { SectionHeader } from "./section-header";
import { TagList } from "./tag";
import "./project-detail.css";

const label = (number: string, text: string, dark = false) => (
  <p className={`case-label${dark ? " case-label--dark" : ""}`}>
    <span>{number}</span> {text}
  </p>
);

// Detalle de proyecto · Figma 2138:1302. Los bloques opcionales (ficha,
// captura móvil, funciones, enlace al sitio) solo aparecen con datos.
export function ProjectDetail({ project }: { project: Project }) {
  const service = serviceName(project.relatedServiceSlug);
  const siteHost = project.siteUrl
    ?.replace(/^https?:\/\/(www\.)?/, "")
    .replace(/\/$/, "");
  const facts = [
    ...(project.facts ?? []),
    ...(service ? [{ label: projectDetail.service, value: service }] : []),
  ];
  const others = publishedProjects()
    .filter((item) => item.slug !== project.slug)
    .slice(0, 2);
  const { closing } = projectDetail;
  return (
    <main id="contenido" className="project-detail">
      <header className="container case-hero">
        <Breadcrumbs
          items={[
            { label: "Proyectos", href: "/proyectos" },
            { label: project.title },
          ]}
        />
        <TagList items={[project.nature, service, project.industry]} />
        <div className="case-hero-row">
          <h1>{project.title}</h1>
          <div className="case-hero-aside">
            <p>{project.summary}</p>
            {project.siteUrl && (
              <a
                className={buttonClass("secondary")}
                href={project.siteUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {projectDetail.visit}
                <Arrow />
                <span className="visually-hidden">
                  {" "}
                  (se abre en una pestaña nueva)
                </span>
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="container case-figure-wrap">
        <figure className="case-figure">
          <div className="case-screen">
            <span className="case-screen-bar" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <Media
              image={{
                ...project.image,
                sizes: "(max-width: 1199px) 92vw, 1296px",
              }}
              priority
            />
          </div>
        </figure>
      </div>

      <section
        className="container case-context"
        aria-labelledby="caso-contexto"
      >
        <div className="case-context-text">
          {label("01", projectDetail.context)}
          <h2 id="caso-contexto" className="case-statement">
            {project.context}
          </h2>
        </div>
        {(facts.length > 0 || siteHost) && (
          <dl className="case-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            {siteHost && (
              <div>
                <dt>{projectDetail.site}</dt>
                <dd>
                  <a
                    href={project.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {siteHost}
                    <span className="visually-hidden">
                      {" "}
                      (se abre en una pestaña nueva)
                    </span>
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}
      </section>

      <section
        className="section section--dark case-developed"
        aria-labelledby="caso-desarrollo"
      >
        <div
          className={`container case-developed-row${project.mobileImage ? "" : " case-developed-row--text"}`}
        >
          {project.mobileImage && (
            <div className="case-phone-panel">
              <div className="case-phone">
                <Media image={{ ...project.mobileImage, sizes: "264px" }} />
              </div>
            </div>
          )}
          <div className="case-developed-text">
            {label("02", projectDetail.developed, true)}
            {project.developedTitle ? (
              <h2 id="caso-desarrollo">{project.developedTitle}</h2>
            ) : (
              <h2 id="caso-desarrollo" className="visually-hidden">
                {projectDetail.developed}
              </h2>
            )}
            <div className="case-developed-body">
              {project.developedBody ? (
                <PublicRichTextView nodes={project.developedBody} />
              ) : (
                <p>{project.developed}</p>
              )}
            </div>
            {project.features && project.features.length > 0 && (
              <ul className="case-features">
                {project.features.map((feature) => (
                  <li key={feature}>
                    <span aria-hidden="true">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                      >
                        <path
                          d="M4.5 10.5l3.5 3.5 7.5-8"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

{project.evidence && (
      <section
        className="container case-evidence"
        aria-labelledby="caso-evidencia"
      >
        <div className="case-evidence-text">
          {label("03", projectDetail.evidence)}
          <h2 id="caso-evidencia" className="case-statement">
            {projectDetail.evidenceStatement}
          </h2>
        </div>
        <div className="case-evidence-box">
          <p>{project.evidence}</p>
        </div>
      </section>
      )}

      {others.length > 0 && (
        <section
          className="container case-others"
          aria-labelledby="otros-proyectos"
        >
          <SectionHeader
            id="otros-proyectos"
            size="subtitle"
            title={
              others.length === 1
                ? projectDetail.otherOne
                : projectDetail.otherMany
            }
            action={
              <Action href="/proyectos" variant="secondary">
                {projectDetail.allProjects}
              </Action>
            }
          />
          <ProjectGrid projects={others} />
        </section>
      )}

      <ContactBand
        before={closing.before}
        highlight={closing.highlight}
        text={closing.text}
      />
    </main>
  );
}
