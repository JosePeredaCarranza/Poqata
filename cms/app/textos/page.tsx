import Link from "next/link";
import { CmsShell } from "../../components/cms-shell";
import { EDITABLE_PAGES } from "../../lib/editorial";

export default function TextIndex() {
  return (
    <CmsShell active="textos">
      <p className="eyebrow">TEXTOS DEL SITIO</p>
      <h1>Páginas y secciones editables</h1>
      <p className="intro">Edita contenido editorial; estructura, navegación y nombres oficiales no se modifican desde este módulo.</p>
      <div className="index-actions"><Link className="button button--secondary" href="/textos/inicio">Abrir Inicio</Link></div>
      <ul className="text-list">
        {EDITABLE_PAGES.map((page) => (
          <li className="text-row" key={page.key}>
            <div><h2>{page.name}</h2><p>{page.description}</p></div>
            <span className="editable-status">Editable</span><Link href={`/textos/${page.key}`} className="row-link">Abrir&nbsp; ↗</Link>
          </li>
        ))}
      </ul>
      <p className="index-note">Cada página tiene una clave editorial estable. Los nombres, rutas y estructura oficial permanecen protegidos.</p>
    </CmsShell>
  );
}
