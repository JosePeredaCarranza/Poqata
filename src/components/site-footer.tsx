import Link from "next/link";
import { footerSiteLinks, shared } from "@/lib/commercial-content";
import { basePath, whatsappUrl } from "@/lib/site";
import { CookieSettingsButton } from "./cookie-settings-button";
import "./site-footer.css";

// Datos del titular administrados en Payload (global legalInfo). Mientras no
// existan, la fila legal muestra solo lo confirmado.
export type FooterLegal = { businessName?: string; ruc?: string };

export function SiteFooter({ legal = {} }: { legal?: FooterLegal }) {
  const holder = [legal.businessName, legal.ruc && `RUC ${legal.ruc}`]
    .filter(Boolean)
    .join(" · ");
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-row">
          <div className="footer-brand">
            <Link href="/" className="footer-wordmark">
              Poqata
            </Link>
            <p>{shared.description}</p>
          </div>
          <div className="footer-columns">
            <nav aria-labelledby="footer-site">
              <p id="footer-site" className="footer-heading">
                Sitio
              </p>
              {footerSiteLinks.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <nav aria-labelledby="footer-contact">
              <p id="footer-contact" className="footer-heading">
                Contacto
              </p>
              <Link href="/contacto">Formulario</Link>
              {whatsappUrl && (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                  <span className="visually-hidden"> (se abre en una pestaña nueva)</span>
                </a>
              )}
              <Link href="/articulos">Artículos técnicos</Link>
            </nav>
          </div>
          <Link href="/libro-de-reclamaciones" className="footer-complaints">
            <picture>
              <source
                type="image/avif"
                srcSet={`${basePath}/images/legal/libro-reclamaciones-206.avif 1x, ${basePath}/images/legal/libro-reclamaciones-412.avif 2x`}
              />
              <img
            draggable={false}
                src={`${basePath}/images/legal/libro-reclamaciones-206.webp`}
                srcSet={`${basePath}/images/legal/libro-reclamaciones-412.webp 2x`}
                alt="Libro de Reclamaciones"
                width="206"
                height="150"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </Link>
        </div>
        <div className="footer-legal">
          <p className="footer-holder">
            <span>© 2026 Poqata</span>
            {holder && <span>{holder}</span>}
          </p>
          <nav aria-label="Información legal" className="footer-legal-links">
            <Link href="/privacidad">Política de privacidad</Link>
            <Link href="/cookies">Política de cookies</Link>
            <CookieSettingsButton />
          </nav>
        </div>
      </div>
    </footer>
  );
}
