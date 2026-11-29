"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { buttonClass } from "./action";
import { openCookieSettingsEvent } from "./cookie-settings-button";
import "./cookie-consent.css";

// Aviso y preferencias de cookies · Figma 2174:1299 y 2174:1534.
// - "Rechazar" pesa lo mismo que "Aceptar".
// - La elección se guarda en poqata_consent durante 6 meses.
// - Google Analytics usa Consent Mode con analytics_storage denegado por
//   defecto y solo se carga si la persona acepta y existe un ID configurado.
const COOKIE = "poqata_consent";
const MAX_AGE = 60 * 60 * 24 * 182;
type Choice = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function readChoice(): Choice | null {
  const match = document.cookie.match(
    /(?:^|;\s*)poqata_consent=(granted|denied)/,
  );
  return (match?.[1] as Choice) ?? null;
}

function writeChoice(choice: Choice) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${choice}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`;
}

function clearAnalyticsCookies() {
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim();
    if (name === "_ga" || name.startsWith("_ga_")) {
      for (const domain of [
        "",
        `; Domain=${location.hostname}`,
        `; Domain=.${location.hostname.replace(/^www\./, "")}`,
      ]) {
        document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
      }
    }
  }
}

function applyConsent(choice: Choice, gaId: string | null) {
  if (!gaId) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  if (!document.getElementById("ga-loader")) {
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }
  window.gtag("consent", "update", { analytics_storage: choice });
  if (choice === "granted" && !document.getElementById("ga-loader")) {
    const script = document.createElement("script");
    script.id = "ga-loader";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
    window.gtag("js", new Date());
    window.gtag("config", gaId, { anonymize_ip: true });
  }
  if (choice === "denied") clearAnalyticsCookies();
}

export function CookieConsent({ gaId }: { gaId: string | null }) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [ready, setReady] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const saved = readChoice();
    setChoice(saved);
    setAnalytics(saved === "granted");
    setReady(true);
    if (saved) applyConsent(saved, gaId);
  }, [gaId]);

  const openPreferences = useCallback(() => {
    opener.current = document.activeElement as HTMLElement | null;
    setAnalytics(readChoice() === "granted");
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    window.addEventListener(openCookieSettingsEvent, openPreferences);
    return () =>
      window.removeEventListener(openCookieSettingsEvent, openPreferences);
  }, [openPreferences]);

  const decide = (next: Choice) => {
    writeChoice(next);
    setChoice(next);
    setAnalytics(next === "granted");
    applyConsent(next, gaId);
    if (dialog.current?.open) dialog.current.close();
  };

  const onClose = () => opener.current?.focus?.();

  return (
    <>
      {ready && !choice && (
        <section
          className="cookie-banner"
          aria-labelledby="cookie-banner-title"
        >
          <h2 id="cookie-banner-title">Usamos cookies</h2>
          <p>
            Usamos Google Analytics para saber qué páginas se visitan y mejorar
            el sitio. Solo lo activamos si aceptas. Más detalles en la{" "}
            <Link href="/cookies/">Política de cookies</Link>.
          </p>
          <div className="cookie-actions">
            <button
              type="button"
              className={buttonClass("secondary")}
              onClick={() => decide("denied")}
            >
              Rechazar
            </button>
            <button
              type="button"
              className={buttonClass("primary")}
              onClick={() => decide("granted")}
            >
              Aceptar
            </button>
          </div>
          <button
            type="button"
            className="cookie-configure"
            onClick={openPreferences}
          >
            Configurar
          </button>
        </section>
      )}

      <dialog
        ref={dialog}
        className="cookie-dialog"
        aria-labelledby="cookie-dialog-title"
        onClose={onClose}
      >
        <div className="cookie-dialog-head">
          <h2 id="cookie-dialog-title">Preferencias de cookies</h2>
          <button
            type="button"
            className="cookie-close"
            aria-label="Cerrar preferencias"
            onClick={() => dialog.current?.close()}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <p className="cookie-dialog-intro">
          Elige qué cookies podemos usar. Puedes cambiarlo cuando quieras desde
          el pie de página.
        </p>
        <div className="cookie-categories">
          <div className="cookie-category">
            <div>
              <p className="cookie-category-title" id="cookie-necesarias">
                Necesarias <span>Siempre activas</span>
              </p>
              <p>
                Recuerdan tu elección sobre cookies. Sin ellas el sitio no
                funciona como debe.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="true"
              aria-disabled="true"
              aria-labelledby="cookie-necesarias"
              className="cookie-switch cookie-switch--locked"
            />
          </div>
          <div className="cookie-category">
            <div>
              <p className="cookie-category-title" id="cookie-analiticas">
                Analíticas
              </p>
              <p>
                Google Analytics: páginas visitadas, tipo de dispositivo y
                ubicación aproximada. Nos ayudan a mejorar el sitio.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={analytics}
              aria-labelledby="cookie-analiticas"
              className="cookie-switch"
              onClick={() => setAnalytics((value) => !value)}
            />
          </div>
        </div>
        <div className="cookie-dialog-actions">
          <div className="cookie-actions">
            <button
              type="button"
              className={buttonClass("secondary")}
              onClick={() => decide("denied")}
            >
              Rechazar todas
            </button>
            <button
              type="button"
              className={buttonClass("primary")}
              onClick={() => decide("granted")}
            >
              Aceptar todas
            </button>
          </div>
          <button
            type="button"
            className={buttonClass("secondary")}
            onClick={() => decide(analytics ? "granted" : "denied")}
          >
            Guardar selección
          </button>
        </div>
      </dialog>
    </>
  );
}
