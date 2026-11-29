"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import "./motion.css";

// Entradas al hacer scroll (docs/animaciones.md). El contenido es visible por
// defecto: solo con JS y sin "reducir movimiento" se marca <html class="motion">
// y los elementos [data-reveal] esperan a entrar en pantalla.
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    root.classList.add("motion");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );
    document
      .querySelectorAll("[data-reveal]:not(.is-visible)")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [path]);
  return null;
}
