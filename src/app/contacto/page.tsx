import { WhatsAppAction } from "@/components/action";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactForm } from "@/components/contact-form";
import { contact } from "@/lib/commercial-content";
import { publishedPage } from "@/lib/published-content";
import { pageMetadata, whatsappUrl } from "@/lib/site";
import "./contacto.css";

export const metadata = pageMetadata(
  "Contacto",
  "Cuéntanos la necesidad de software de tu negocio. No necesitas una especificación técnica.",
  "/contacto/",
);

// Contacto · Figma 2142:1152. Sin cierre: la página ya es la conversación.
export default function ContactPage() {
  return (
    <main id="contenido" className="container contact-page">
      <Breadcrumbs items={[{ label: "Contacto" }]} />
      <div className="contact-grid">
        <div className="contact-intro">
          <h1>{contact.title}</h1>
          <p className="contact-lead" data-editorial-field="intro">
            {publishedPage("contacto", contact.intro)}
          </p>
          {whatsappUrl && (
            <section className="contact-whatsapp" aria-labelledby="whatsapp-titulo">
              <p>{contact.whatsappLabel}</p>
              <h2 id="whatsapp-titulo">{contact.whatsappTitle}</h2>
              <p className="contact-whatsapp-text">{contact.whatsappText}</p>
              <WhatsAppAction url={whatsappUrl} variant="primary">
                {contact.whatsappAction}
              </WhatsAppAction>
            </section>
          )}
          <section className="contact-after" aria-labelledby="despues-titulo">
            <h2 id="despues-titulo">{contact.afterTitle}</h2>
            <ol>
              {contact.after.map((step, index) => (
                <li key={step}>
                  <span aria-hidden="true">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>
        <ContactForm whatsappUrl={whatsappUrl} />
      </div>
    </main>
  );
}
