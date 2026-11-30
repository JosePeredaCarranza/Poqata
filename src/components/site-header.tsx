"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { headerLinks, navigation, shared } from "@/lib/commercial-content";
import { basePath } from "@/lib/site";
import { Action, WhatsAppAction } from "./action";
import "./site-header.css";

// Navegación del rediseño (Figma 2114:796 escritorio, 2121:804 tablet,
// 2142:1509 menú móvil abierto). Por debajo de 1200 px se usa el menú.
export function SiteHeader({ whatsappUrl }: { whatsappUrl: string | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) button.current?.focus();
  };

  // Cualquier navegación (incluido el botón principal del menú) lo cierra.
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [
        button.current,
        ...Array.from(
          panel.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [],
        ),
      ].filter(Boolean) as HTMLElement[];
      const index = items.indexOf(document.activeElement as HTMLElement);
      if (
        (event.shiftKey && index === 0) ||
        (!event.shiftKey && index === items.length - 1)
      ) {
        event.preventDefault();
        items[event.shiftKey ? items.length - 1 : 0]?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const media = window.matchMedia("(min-width: 1200px)");
    const onResize = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", onResize);
    return () => {
      root.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      media.removeEventListener("change", onResize);
    };
  }, [open]);

  function active(href: string) {
    return href === "/"
      ? path === "/"
      : path.startsWith(href.replace(/\/$/, ""));
  }

  return (
    <header className={`site-header${open ? " site-header--open" : ""}`}>
      <div className="header-inner container">
        <Link
          href="/"
          className="brand"
          aria-label="Poqata, Inicio"
          onClick={() => close(false)}
        >
          <img
            draggable={false}
            src={`${basePath}/brand/horizontal-color-on-light.svg`}
            alt=""
            width="159"
            height="64"
            fetchPriority="high"
          />
        </Link>
        <nav className="desktop-nav" aria-label="Navegación principal">
          {headerLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link
            href="/contacto"
            className="header-contact"
            aria-current={active("/contacto") ? "page" : undefined}
          >
            Contacto
          </Link>
          <Action />
        </div>
        <button
          ref={button}
          type="button"
          className="menu-toggle"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => (open ? close() : setOpen(true))}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            {open ? (
              <path
                d="M5.5 5.5L16.5 16.5M16.5 5.5L5.5 16.5"
                stroke="currentColor"
                strokeWidth="1.83333"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M3.66667 6.41667H18.3333M3.66667 11H18.3333M3.66667 15.5833H18.3333"
                stroke="currentColor"
                strokeWidth="1.83333"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>
      <div
        ref={panel}
        id="mobile-menu"
        className="mobile-menu"
        hidden={!open}
        inert={!open}
      >
        <nav className="mobile-menu-links container" aria-label="Navegación móvil">
          {navigation.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              style={{ "--i": index } as CSSProperties}
              aria-current={active(item.href) ? "page" : undefined}
              onClick={() => close(false)}
            >
              {item.label}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M7 17L17 7M17 16V7H8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          ))}
        </nav>
        <div className="mobile-menu-actions container">
          <Action />
          <WhatsAppAction url={whatsappUrl} variant="secondary" />
          <p>{shared.menuNote}</p>
        </div>
      </div>
    </header>
  );
}
