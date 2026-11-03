import Link from "next/link";
import { CmsShell } from "../../../../components/cms-shell";
import { getHomeDraft } from "../../../../lib/db";

export const dynamic = "force-dynamic";

export default function HomePreview() {
  const draft = getHomeDraft();
  return (
    <CmsShell active="textos">
      <p className="eyebrow">TEXTOS DEL SITIO / INICIO</p>
      <h1>Vista previa privada</h1>
      <p className="intro">Este contenido proviene del último borrador guardado en esta computadora. No está publicado.</p>
      <div className="preview-banner">Borrador · revisión {draft.version} · solo desarrollo local</div>
      <section className="site-preview" aria-label="Vista previa del texto de Inicio">
        <header className="site-preview__header">
          <img src="/brand/horizontal-color-on-light.svg" width="132" height="53" alt="Poqata" />
          <span>Inicio &nbsp; Servicios &nbsp; Proyectos &nbsp; Nosotros &nbsp; Contacto</span>
        </header>
        <div className="site-preview__hero">
          <div>
            <p className="site-preview__eyebrow">DESARROLLO DE SOFTWARE A MEDIDA</p>
            <h2>Software a medida<br />para necesidades<br />de tu negocio.</h2>
            <p className="site-preview__editable">{draft.content}</p>
            <span className="site-preview__cta">Cuéntanos qué necesitas&nbsp; ↗</span>
            <small>No necesitas tener una especificación técnica.</small>
          </div>
          <div className="site-preview__aside">
            <p className="site-preview__eyebrow">DE LA NECESIDAD A UNA SOLUCIÓN</p>
            <h3>Antes de elegir tecnología,<br />hay preguntas que resolver.</h3>
            <ol><li>¿Qué necesita funcionar mejor?</li><li>Personas, información y contexto</li><li>Evaluar una solución a medida</li></ol>
            <small>Esquema orientativo. No representa un proyecto publicado.</small>
          </div>
        </div>
      </section>
      <Link href="/textos/inicio" className="button button--secondary">Volver al editor</Link>
    </CmsShell>
  );
}
