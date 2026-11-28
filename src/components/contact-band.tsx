import { whatsappUrl } from "@/lib/site";
import { Action, WhatsAppAction } from "./action";
import "./contact-band.css";

// Cierre · Figma 2115:850. El título termina en una palabra destacada en
// píldora; algunas páginas agregan una bajada.
export function ContactBand({
  before = "¿Tienes una necesidad que quieres",
  highlight = "resolver?",
  text,
  whatsapp = true,
}: {
  before?: string;
  highlight?: string;
  text?: string;
  whatsapp?: boolean;
}) {
  return (
    <section className="contact-band container" aria-labelledby="cierre-titulo">
      <div className="contact-band-inner">
        <h2 id="cierre-titulo" className="t-page">
          {before} <span className="contact-band-pill">{highlight}</span>
        </h2>
        {text && <p className="lead">{text}</p>}
        <div className="contact-band-actions">
          <Action />
          {whatsapp && <WhatsAppAction url={whatsappUrl} variant="on-dark" />}
        </div>
      </div>
    </section>
  );
}
