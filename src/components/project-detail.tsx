import type { Project } from "@/lib/publications";
import { Breadcrumbs } from "./breadcrumbs";
import { ContactBand } from "./contact-band";
import { PublicRichTextView } from "./public-rich-text";
import "./page-hero.css";
import "./project-detail.css";

export function ProjectDetail({ project }: { project: Project }) {
  return (
    <main id="contenido" className="container project-detail">
      <Breadcrumbs
        items={[
          { label: "Proyectos", href: "/proyectos/" },
          { label: project.title },
        ]}
      />
      <header className="page-hero">
        <p className="label">{project.nature.toUpperCase()}</p>
        <h1>{project.title}</h1>
        <p className="lead">{project.summary}</p>
      </header>
      <figure className="publication-figure">
        <img
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
        />
      </figure>
      {[
        ["01 / CONTEXTO Y OBJETIVO", project.context],
        ["02 / QUÉ SE DESARROLLÓ", project.developed],
        ["03 / EVIDENCIA Y LÍMITES", project.evidence],
      ].map(([label, text]) => (
        <section className="publication-section" key={label}>
          <h2 className="label">{label}</h2>
          {label === "02 / QUÉ SE DESARROLLÓ" && project.developedBody ? (
            <div className="public-rich-text">
              <PublicRichTextView nodes={project.developedBody} />
            </div>
          ) : (
            <p>{text}</p>
          )}
        </section>
      ))}
      <ContactBand
        title="¿Buscas una solución con necesidades similares?"
        text="El alcance y presupuesto se determinan para cada caso."
      />
    </main>
  );
}
