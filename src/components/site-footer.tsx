import Link from "next/link";
import { navigation, shared } from "@/lib/commercial-content";
import "./site-footer.css";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="footer-brand" href="/">
            Poqata
          </Link>
          <p>{shared.description}</p>
        </div>
        <div>
          <p className="label">EXPLORAR</p>
          <nav aria-label="Navegación al pie">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="footer-secondary">
            <Link href="/articulos/">Artículos técnicos</Link>
            <Link href="/privacidad/">Privacidad</Link>
          </div>
        </div>
        <small>© Poqata</small>
      </div>
    </footer>
  );
}
