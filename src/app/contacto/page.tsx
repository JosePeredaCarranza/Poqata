import { PageHero } from "@/components/page-hero";
import { ContactForm } from "@/components/contact-form";
import { contact } from "@/lib/commercial-content";
import { pageMetadata, whatsappUrl } from "@/lib/site";
import { publishedPage } from "@/lib/published-content";
import "@/components/action.css";
import "@/components/field-hint.css";
import "./contacto.css";
export const metadata = pageMetadata(
  "Contacto",
  "Cuéntanos la necesidad de software de tu negocio. No necesitas una especificación técnica.",
  "/contacto/",
);
export default function ContactPage() {
  return (
    <main id="contenido" className="container contact-page">
      <PageHero
        name="Contacto"
        label="CONTACTO"
        title={contact.title}
        intro={publishedPage("contacto", contact.intro)}
      />
      <div className="contact-grid">
        <ContactForm whatsappUrl={whatsappUrl} />
        <aside className="contact-aside">
          <section className="panel whatsapp">
            <p className="label">OTRO CANAL</p>
            <h2>
              También puedes escribir
              <br />
              por WhatsApp.
            </h2>
            <p>
              Abre una conversación desde tu aplicación. Esto no significa que
              el mensaje haya sido enviado.
            </p>
            <button
              className="button"
              disabled
              aria-describedby="whatsapp-pending"
            >
              WhatsApp no disponible
            </button>
            <p id="whatsapp-pending" className="field-hint">
              El canal estará disponible cuando se confirme el número de
              contacto.
            </p>
          </section>
          <section className="panel after-contact">
            <p className="label">DESPUÉS DE ESCRIBIR</p>
            <ol>
              {contact.after.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ol>
            <p className="field-hint">
              No se publica un plazo de respuesta hasta que esté confirmado
              operativamente.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
