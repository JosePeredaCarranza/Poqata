import { Breadcrumbs, ContactBand, TextLink } from "./commercial";
import { services } from "@/lib/commercial-content";
import type { Project, TechnicalArticle } from "@/lib/publications";
import { PublicRichTextView } from "./public-rich-text";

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
export function ArticleDetail({ article }: { article: TechnicalArticle }) {
  const service = services.find(
    (item) => item.slug === article.relatedServiceSlug,
  );
  return (
    <main id="contenido" className="container article-detail">
      <Breadcrumbs
        items={[
          { label: "Artículos técnicos", href: "/articulos/" },
          { label: article.title },
        ]}
      />
      <header className="page-hero">
        <p className="label">{article.topic}</p>
        <h1>{article.title}</h1>
        <p className="lead">
          {article.author} ·{" "}
          <time dateTime={article.publishedAt}>{article.publishedAt}</time>
        </p>
      </header>
      <div className="article-layout">
        <article className="panel article-body">
          <h2>{article.question}</h2>
          {article.body && (
            <div className="public-rich-text">
              <PublicRichTextView nodes={article.body} />
            </div>
          )}
          {article.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
          <section>
            <h2>Fuentes y revisión</h2>
            <ul>
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} rel="noreferrer">
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </article>
        {service && (
          <aside className="panel article-related">
            <p className="label">SERVICIO RELACIONADO</p>
            <h2>{service.name}</h2>
            <TextLink href={`/servicios/${service.slug}/`}>
              Explorar servicio
            </TextLink>
          </aside>
        )}
      </div>
      <div className="collection-note">
        <TextLink href="/articulos/">Volver a artículos técnicos</TextLink>
      </div>
    </main>
  );
}
