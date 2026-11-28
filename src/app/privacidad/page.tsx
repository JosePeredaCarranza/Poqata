import { PageHero } from "@/components/page-hero";
import { pageMetadata } from "@/lib/site";
import "./privacidad.css";
export const metadata = pageMetadata(
  "Privacidad",
  "Información sobre el uso del formulario de consulta de Poqata.",
  "/privacidad/",
);
export default function PrivacyPage() {
  return (
    <main id="contenido" className="container privacy-page">
      <PageHero
        name="Privacidad"
        label="PRIVACIDAD"
        title="Tu consulta y tus datos."
        intro="El formulario de contacto todavía no envía información a Poqata."
      />
      <section className="panel prose">
        <h2>Mientras revisas esta versión</h2>
        <p>
          Los datos que escribes permanecen en el formulario de esta página. No
          se guardan como consulta ni se entregan a un destinatario. Puedes
          borrarlos o cerrar la página.
        </p>
        <h2>Antes de habilitar el envío</h2>
        <p>
          Se informará quién es responsable del tratamiento, cómo contactar con
          esa persona, para qué se utilizan los datos y cómo solicitar su
          eliminación. La política completa y el canal de consultas deberán
          estar disponibles antes de recibir información mediante el formulario.
        </p>
        <p>
          No incluyas contraseñas, datos sensibles ni información confidencial
          de terceros en tu descripción.
        </p>
      </section>
    </main>
  );
}
