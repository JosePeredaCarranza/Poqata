"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/lib/commercial-content";
import { basePath } from "@/lib/site";
import "./site-header.css";

export function SiteHeader() {
  const path = usePathname();
  const home = path === "/";
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        button.current?.focus();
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
    const media = window.matchMedia("(min-width: 1000px)");
    const onResize = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", onResize);
    return () => {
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
    <header className={`site-header${home ? " site-header--home" : ""}`}>
      <div className="header-inner container">
        <Link
          href="/"
          className="brand"
          aria-label="Poqata, Inicio"
          onClick={() => setOpen(false)}
        >
          {home ? (
            <span className="home-brand-lockup" aria-hidden="true">
              <span className="home-brand-symbol" />
              <span className="home-brand-wordmark" />
            </span>
          ) : (
            <img
              src={`${basePath}/brand/horizontal-color-on-light.svg`}
              alt="Poqata"
              width="220"
              height="89"
              fetchPriority="high"
            />
          )}
        </Link>
        <nav className="desktop-nav" aria-label="Navegación principal">
          {home
            ? [navigation.slice(0, 3), navigation.slice(3)].map(
                (items, index) => (
                  <div className="desktop-nav-group" key={index}>
                    {items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active(item.href) ? "page" : undefined}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                ),
              )
            : navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
        </nav>
        <button
          ref={button}
          className="menu-toggle"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => (open ? close() : setOpen(true))}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            {open ? (
              <path d="m6 6 12 12M18 6 6 18" />
            ) : (
              <path d="M5 7h14M5 12h14M5 17h14" />
            )}
          </svg>
        </button>
      </div>
      <nav
        ref={panel}
        id="mobile-menu"
        className="mobile-nav container"
        aria-label="Navegación móvil"
        hidden={!open}
        aria-hidden={!open}
        inert={!open}
      >
        <p className="label">NAVEGACIÓN</p>
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active(item.href) ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {item.label}
            <span aria-hidden="true">↗</span>
          </Link>
        ))}
      </nav>
      {open && (
        <button
          tabIndex={-1}
          className="menu-backdrop"
          aria-label="Cerrar menú"
          onClick={close}
        />
      )}
    </header>
  );
}
