import Link from "next/link";
import { CmsShell } from "../components/cms-shell";

export default function Dashboard() {
  return (
    <CmsShell active="resumen">
      <p className="eyebrow">PANEL</p>
      <h1>Contenido y publicaciones</h1>
      <p className="intro">Vista operativa del contenido. Las métricas comerciales y un CRM quedan fuera del CMS.</p>
      <div className="dashboard-grid">
        <Link href="/textos" className="module-card">
          <h2>Textos del sitio</h2>
          <p>Modificar contenido de las páginas comerciales.</p>
          <span className="card-link">Abrir Textos&nbsp; ↗</span>
        </Link>
        <div className="module-card module-card--inactive" aria-disabled="true">
          <h2>Artículos técnicos</h2>
          <p>Crear borradores y gestionar publicación.</p>
          <span>Disponible en otro incremento</span>
        </div>
        <div className="module-card module-card--inactive" aria-disabled="true">
          <h2>Proyectos</h2>
          <p>Registrar trabajos reales con evidencia y permisos.</p>
          <span>Disponible en otro incremento</span>
        </div>
        <div className="module-card module-card--inactive" aria-disabled="true">
          <h2>Imágenes</h2>
          <p>Subir archivos y describirlos correctamente.</p>
          <span>Disponible en otro incremento</span>
        </div>
      </div>
      <p className="info-panel">La disponibilidad pública se confirma por separado. Guardar un borrador no equivale a publicar.</p>
    </CmsShell>
  );
}
