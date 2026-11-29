"use client";

import { buttonClass, type ButtonVariant } from "./action";
import { Arrow } from "./arrow";

// Reabre las preferencias de cookies (el aviso escucha este evento).
export const openCookieSettingsEvent = "poqata:cookie-settings";

export function CookieSettingsButton({
  variant = "link",
}: {
  variant?: ButtonVariant | "link";
}) {
  const open = () => window.dispatchEvent(new Event(openCookieSettingsEvent));
  if (variant === "link") {
    return (
      <button type="button" className="footer-link-button" onClick={open}>
        Configurar cookies
      </button>
    );
  }
  return (
    <button type="button" className={buttonClass(variant)} onClick={open}>
      Configurar cookies
      <Arrow />
    </button>
  );
}
