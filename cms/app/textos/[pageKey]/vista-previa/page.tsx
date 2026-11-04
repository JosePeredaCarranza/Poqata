import Link from "next/link";
import { notFound } from "next/navigation";
import { CmsShell } from "../../../../components/cms-shell";
import { nodeSqliteRepository } from "../../../../lib/db";
import { readDraft } from "../../../../lib/draft-repository";
import { getPage } from "../../../../lib/editorial";
import { getLocalD1Draft, usesLocalD1 } from "../../../../lib/local-d1";

export const dynamic = "force-dynamic";

export default async function PagePreview({ params }: { params: Promise<{ pageKey: string }> }) {
  const { pageKey } = await params;
  const page = getPage(pageKey);
  if (!page) notFound();
  const draft = usesLocalD1()
    ? await getLocalD1Draft(page.key, page.field.key)
    : await readDraft(nodeSqliteRepository(), page.key, page.field.key);
  return (
    <CmsShell active="textos">
      <p className="eyebrow">TEXTOS DEL SITIO / {page.name.toUpperCase()}</p>
      <h1>Vista previa privada</h1>
      <p className="intro">Este campo proviene del último borrador guardado en esta computadora. La vista es orientativa y no representa la página comercial completa.</p>
      <div className="preview-banner">Borrador · revisión {draft.version} · solo desarrollo local</div>
      <section className="site-preview" aria-label={`Vista previa del texto de ${page.name}`}>
        <header className="site-preview__header">
          <img src="/brand/horizontal-color-on-light.svg" width="132" height="53" alt="Poqata" />
          <span>Inicio &nbsp; Servicios &nbsp; Proyectos &nbsp; Nosotros &nbsp; Contacto</span>
        </header>
        <div className="site-preview__hero">
          <div>
            <p className="site-preview__eyebrow">{page.name.toUpperCase()}</p>
            <h2>{page.key === "inicio" ? <>Software a medida<br />para necesidades<br />de tu negocio.</> : page.name}</h2>
            <p className="site-preview__editable">{draft.content || "Aún no hay un borrador guardado para este campo."}</p>
            {page.key === "inicio" && <><span className="site-preview__cta">Cuéntanos qué necesitas&nbsp; ↗</span><small>No necesitas tener una especificación técnica.</small></>}
          </div>
          <div className="site-preview__aside">
            <p className="site-preview__eyebrow">CAMPO EDITORIAL</p>
            <h3>{page.field.label}</h3>
            <p>{page.description}</p>
            <small>Los nombres, rutas, navegación y estructura oficial no se editan aquí.</small>
          </div>
        </div>
      </section>
      <Link href={`/textos/${page.key}`} className="button button--secondary">Volver al editor</Link>
    </CmsShell>
  );
}
