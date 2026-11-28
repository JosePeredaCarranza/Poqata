"use client";

// Reabre las preferencias de cookies (componente de consentimiento, etapa legal).
export const openCookieSettingsEvent = "poqata:cookie-settings";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      className="footer-link-button"
      onClick={() => window.dispatchEvent(new Event(openCookieSettingsEvent))}
    >
      Configurar cookies
    </button>
  );
}
