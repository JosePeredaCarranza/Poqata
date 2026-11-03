"use client";

import Link from "next/link";
import { useState, type MouseEvent, type ReactNode } from "react";

type Props = {
  active: "resumen" | "textos";
  children: ReactNode;
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
};

export function CmsShell({ active, children, onNavigate }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const link = (href: string, label: string, symbol: string, selected = false) => (
    <Link
      href={href}
      className={"nav-link" + (selected ? " nav-link--active" : "")}
      aria-current={selected ? "page" : undefined}
      onClick={(event) => { onNavigate?.(event, href); setMobileOpen(false); }}
    >
      <span className="nav-symbol" aria-hidden="true">{symbol}</span>{label}
    </Link>
  );

  return (
    <div className="cms-frame">
      <aside id="mobile-navigation" className={"cms-sidebar" + (mobileOpen ? " cms-sidebar--open" : "")} aria-label="Navegación del CMS">
        <Link href="/" className="brand-link" aria-label="Poqata, panel local" onClick={(event) => onNavigate?.(event, "/")}>
          <img src="/brand/horizontal-mono-white.svg" width="181" height="73" alt="Poqata" />
        </Link>
        <p className="sidebar-eyebrow">PANEL PRIVADO</p>
        <nav className="sidebar-nav">
          {link("/", "Resumen", "▦", active === "resumen")}
          {link("/textos", "Textos del sitio", "≡", active === "textos")}
          <span className="nav-link nav-link--disabled"><span className="nav-symbol" aria-hidden="true">▤</span>Artículos</span>
          <span className="nav-link nav-link--disabled"><span className="nav-symbol" aria-hidden="true">▥</span>Proyectos</span>
          <span className="nav-link nav-link--disabled"><span className="nav-symbol" aria-hidden="true">▧</span>Imágenes</span>
          <span className="nav-link nav-link--disabled"><span className="nav-symbol" aria-hidden="true">♙</span>Accesos</span>
        </nav>
        <p className="sidebar-foot">Acceso solo local<br /><span>Sin sesión de producción</span></p>
      </aside>
      <div className="cms-main">
        <header className="cms-topbar">
          <span className="mobile-brand"><img src="/brand/horizontal-color-on-light.svg" width="102" height="41" alt="Poqata" /></span>
          <div>
            <p>CMS POQATA / ÁREA PRIVADA</p>
            <span className="local-badge">Desarrollo local · sin publicación</span>
          </div>
          <button type="button" className="mobile-menu" aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => setMobileOpen(!mobileOpen)}>
            <span className="sr-only">{mobileOpen ? "Cerrar menú" : "Abrir menú"}</span>☰
          </button>
        </header>
        <main className="cms-content" id="contenido">{children}</main>
      </div>
    </div>
  );
}
