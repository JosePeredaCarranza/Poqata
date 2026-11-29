import { Breadcrumbs } from "@/components/breadcrumbs";
import { ComplaintForm } from "@/components/complaint-form";
import { legalInfo } from "@/lib/published-content";
import { pageMetadata, siteName } from "@/lib/site";
import "./libro.css";

export const metadata = pageMetadata(
  "Libro de Reclamaciones",
  "Registra un reclamo o una queja sobre el servicio de Poqata. Respondemos por escrito en un plazo máximo de 15 días hábiles.",
  "/libro-de-reclamaciones/",
);

// Libro de Reclamaciones · Figma 2170:1281.
export default function ComplaintsBookPage() {
  const legal = legalInfo();
  const pending = "Pendiente de registro";
  const provider = [
    ["Nombre comercial", siteName],
    ["Razón social", legal.businessName],
    ["RUC", legal.ruc],
    ["Domicilio fiscal", legal.fiscalAddress],
    ["Sitio web", "poqata.com"],
  ] as const;
  return (
    <main id="contenido" className="container complaints-page">
      <Breadcrumbs items={[{ label: "Libro de Reclamaciones" }]} />
      <div className="complaints-hero">
        <h1>Libro de Reclamaciones</h1>
        <p>
          Si algo de nuestro servicio no salió como esperabas, regístralo aquí.
          Te respondemos por escrito en un plazo máximo de 15 días hábiles.
        </p>
      </div>
      <div className="complaints-row">
        <div className="complaints-aside">
          <section className="complaints-card" aria-labelledby="plazo">
            <p className="complaints-eyebrow" id="plazo">
              Plazo de respuesta
            </p>
            <p className="complaints-figure">
              <strong>15</strong> días hábiles
            </p>
            <p className="complaints-muted">
              Te respondemos por escrito al correo que indiques. Ese plazo no se
              puede ampliar.
            </p>
          </section>
          <section className="complaints-card" aria-labelledby="reclamo-queja">
            <h2 id="reclamo-queja">¿Reclamo o queja?</h2>
            <dl className="complaints-terms">
              <div>
                <dt>Reclamo</dt>
                <dd>
                  No estás conforme con el servicio o producto que contrataste.
                </dd>
              </div>
              <div>
                <dt>Queja</dt>
                <dd>
                  Te molestó la atención que recibiste, sin relación directa con
                  lo contratado.
                </dd>
              </div>
            </dl>
          </section>
          <section className="complaints-provider" aria-labelledby="proveedor">
            <p className="complaints-eyebrow" id="proveedor">
              Datos del proveedor
            </p>
            <dl>
              {provider.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className={value ? undefined : "complaints-pending"}>
                    {value || pending}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <p className="complaints-note">
            Presentar un reclamo no impide acudir a otras vías de solución de
            controversias ni es requisito previo para interponer una denuncia
            ante el Indecopi.
          </p>
        </div>
        <ComplaintForm />
      </div>
    </main>
  );
}
