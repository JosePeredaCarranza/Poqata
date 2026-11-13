import Link from "next/link";
import type { ReactNode } from "react";
import {
  navigation,
  shared,
  services,
  collections,
} from "@/lib/commercial-content";

export function Arrow() {
  return (
    <span className="arrow" aria-hidden="true">
      ↗
    </span>
  );
}
export function Action({
  href = "/contacto/",
  children = shared.cta,
  light = false,
}: {
  href?: string;
  children?: ReactNode;
  light?: boolean;
}) {
  return (
    <Link className={`button${light ? " button--light" : ""}`} href={href}>
      {children}
      <Arrow />
    </Link>
  );
}
export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className="text-link" href={href}>
      {children}
      <Arrow />
    </Link>
  );
}
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="footer-brand" href="/">
            Poqata
          </Link>
          <p>{shared.description}</p>
        </div>
        <div>
          <p className="label">EXPLORAR</p>
          <nav aria-label="Navegación al pie">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="footer-secondary">
            <Link href="/articulos/">Artículos técnicos</Link>
            <Link href="/privacidad/">Privacidad</Link>
          </div>
        </div>
        <small>© Poqata</small>
      </div>
    </footer>
  );
}
export function Breadcrumbs({
  items,
}: {
  items: readonly { label: string; href?: string }[];
}) {
  return (
    <nav className="breadcrumbs" aria-label="Ruta de navegación">
      <ol>
        <li>
          <Link href="/">Inicio</Link>
        </li>
        {items.map((item, i) => (
          <li key={item.label}>
            {item.href ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function PageHero({
  label,
  title,
  intro,
  name,
  parent,
  className = "",
}: {
  label: string;
  title: string;
  intro: string;
  name: string;
  parent?: { label: string; href: string };
  className?: string;
}) {
  return (
    <>
      <Breadcrumbs items={[...(parent ? [parent] : []), { label: name }]} />
      <section className={`page-hero ${className}`}>
        <p className="label">{label}</p>
        <h1>{title}</h1>
        <p className="lead">{intro}</p>
      </section>
    </>
  );
}
export function SectionTitle({
  label,
  title,
}: {
  label: string;
  title: string;
}) {
  return (
    <div className="section-heading">
      <p className="label">{label}</p>
      <h2>{title}</h2>
    </div>
  );
}
export function Steps({
  items,
  cards = false,
}: {
  items: readonly (readonly [string, string])[];
  cards?: boolean;
}) {
  return (
    <ol className={`steps${cards ? " steps--cards" : ""}`}>
      {items.map(([title, text], i) => (
        <li key={title}>
          <span className="step-number">{String(i + 1).padStart(2, "0")}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}
export function ContactBand({
  title = "Cuéntanos la necesidad que quieres resolver.",
  text = "La conversación permite evaluar alcance y posibilidades.",
  actionLabel = "Cuéntanos tu necesidad",
}: {
  title?: string;
  text?: string;
  actionLabel?: string;
}) {
  return (
    <aside className="contact-band">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <Action light>{actionLabel}</Action>
    </aside>
  );
}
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
export function CollectionPage({
  kind,
  entries = [],
}: {
  kind: keyof typeof collections;
  entries?: { slug: string; title: string; summary: string }[];
}) {
  const content = collections[kind];
  return (
    <main id="contenido" className={`container collection collection--${kind}`}>
      <PageHero
        label={content.label}
        name={content.name}
        title={content.title}
        intro={content.intro}
      />
      {entries.length ? (
        <section className="publication-index" aria-label={content.name}>
          {entries.map((entry) => (
            <article key={entry.slug}>
              <h2>
                <Link href={`/${kind}/${entry.slug}/`}>
                  {entry.title}
                  <Arrow />
                </Link>
              </h2>
              <p>{entry.summary}</p>
            </article>
          ))}
        </section>
      ) : (
        <section className="panel empty-state">
          <p className="label">{content.name.toUpperCase()}</p>
          <h2>{content.empty}</h2>
          <p>{content.detail}</p>
          <div className="empty-actions">
            <TextLink href="/servicios/">
              {kind === "proyectos"
                ? "Explorar nuestros servicios"
                : "Ver servicios"}
            </TextLink>
            {kind === "proyectos" && (
              <TextLink href="/contacto/">Hablar con Poqata</TextLink>
            )}
          </div>
        </section>
      )}
      <section className="collection-note">
        <p className="label">{content.noteLabel}</p>
        <p>{content.note}</p>
      </section>
      <ContactBand
        title="Conversemos sobre lo que necesitas."
        text="El alcance y presupuesto se determinan para cada caso."
      />
    </main>
  );
}
export function StatusPage({
  kind,
}: {
  kind: "missing" | "retired" | "error";
}) {
  const titles = {
    missing: "No encontramos esta página.",
    retired: "Este contenido ya no está disponible.",
    error: "No pudimos mostrar este contenido.",
  };
  const descriptions = {
    missing:
      "Es posible que la dirección sea incorrecta o que el contenido ya no esté disponible.",
    retired: "Puedes explorar las publicaciones disponibles o volver a Inicio.",
    error:
      "Se produjo un problema temporal. Puedes intentarlo de nuevo más tarde.",
  };
  return (
    <main id="contenido" className="container status-page">
      <p className="label">
        {kind === "missing" ? "404 / ESTADO DEL SITIO" : "ESTADO DEL SITIO"}
      </p>
      <h1>{titles[kind]}</h1>
      <p className="lead">{descriptions[kind]}</p>
      <section className="panel">
        <p>Vuelve a Inicio o explora los servicios.</p>
        <div className="status-actions">
          <Action href="/">Volver a Inicio</Action>
          <TextLink href="/servicios/">Ver Servicios</TextLink>
        </div>
      </section>
    </main>
  );
}
